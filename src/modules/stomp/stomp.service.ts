import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  StompCommand,
  StompFrame,
  StompSession,
  StompSubscription,
} from './stomp.types';
import { StompFrameParser } from './stomp-frame.parser';
import * as WebSocket from 'ws';

@Injectable()
export class StompService {
  private readonly logger = new Logger(StompService.name);

  /** 活跃会话 (sessionId -> session) */
  private sessions = new Map<string, StompSession>();
  /** 按目标路由订阅 (destination -> subscriptionId -> subscription) */
  private destinations = new Map<string, Map<string, StompSubscription>>();
  /** WebSocket 到 sessionId 的反向映射 */
  private socketToSession = new Map<WebSocket, string>();

  private sessionCounter = 0;

  constructor(
    private readonly configService: ConfigService,
    private readonly frameParser: StompFrameParser,
  ) {}

  /** 处理 CONNECT 帧 */
  handleConnect(socket: WebSocket, frame: StompFrame): void {
    const remoteAddress =
      (socket as any)._socket?.remoteAddress || 'unknown';

    // 创建会话
    const sessionId = 'sess-' + Date.now() + '-' + ++this.sessionCounter;
    const session: StompSession = {
      id: sessionId,
      socket,
      connected: true,
      subscriptions: new Map(),
      lastIncomingHeartbeat: Date.now(),
      remoteAddress,
    };

    this.sessions.set(sessionId, session);
    this.socketToSession.set(socket, sessionId);

    this.logger.log(`STOMP 客户端已连接: ${sessionId} (${remoteAddress})`);

    // 心跳协商
    const heartbeatConfig = this.negotiateHeartbeat(frame);
    if (heartbeatConfig) {
      this.setupHeartbeat(session, heartbeatConfig);
    }

    // 发送 CONNECTED 帧
    const connectedHeaders: Record<string, string> = {
      version: '1.2',
      server: 'kk-server-stomp/1.0',
    };
    if (heartbeatConfig) {
      connectedHeaders['heart-beat'] =
        `${heartbeatConfig.outgoing},${heartbeatConfig.incoming}`;
    }

    this.sendFrame(socket, {
      command: StompCommand.CONNECTED,
      headers: connectedHeaders,
      body: '',
    });
  }

  /** 处理 SUBSCRIBE 帧 */
  handleSubscribe(socket: WebSocket, frame: StompFrame): void {
    const session = this.getSession(socket);
    if (!session) {
      this.sendError(socket, '未建立连接');
      return;
    }

    const id = frame.headers['id'];
    const destination = frame.headers['destination'];

    if (!id || !destination) {
      this.sendError(socket, 'SUBSCRIBE 帧缺少 id 或 destination 头');
      return;
    }

    // 如果已订阅相同 ID，先取消
    if (session.subscriptions.has(id)) {
      this.handleUnsubscribe(socket, {
        command: StompCommand.UNSUBSCRIBE,
        headers: { id },
        body: '',
      });
    }

    const sub: StompSubscription = {
      id,
      destination,
      sessionId: session.id,
    };
    session.subscriptions.set(id, sub);

    // 注册到目标路由表
    if (!this.destinations.has(destination)) {
      this.destinations.set(destination, new Map());
    }
    this.destinations.get(destination)!.set(id, sub);

    this.logger.debug(
      `STOMP 订阅: ${session.id} -> ${destination} (id=${id})`,
    );
  }

  /** 处理 UNSUBSCRIBE 帧 */
  handleUnsubscribe(socket: WebSocket, frame: StompFrame): void {
    const session = this.getSession(socket);
    if (!session) return;

    const id = frame.headers['id'];
    if (!id) return;

    const sub = session.subscriptions.get(id);
    if (sub) {
      const destSubs = this.destinations.get(sub.destination);
      if (destSubs) {
        destSubs.delete(id);
        if (destSubs.size === 0) {
          this.destinations.delete(sub.destination);
        }
      }
      session.subscriptions.delete(id);
      this.logger.debug(
        `STOMP 取消订阅: ${session.id} 移除 ${sub.destination} (id=${id})`,
      );
    }
  }

  /** 处理 SEND 帧 */
  handleSend(socket: WebSocket, frame: StompFrame): void {
    const session = this.getSession(socket);
    if (!session) {
      this.sendError(socket, '未建立连接');
      return;
    }

    const destination = frame.headers['destination'];
    if (!destination) {
      this.sendError(socket, 'SEND 帧缺少 destination 头');
      return;
    }

    this.logger.debug(`STOMP 发送: ${destination} (来自 ${session.id})`);

    // 路由消息到目标的所有订阅者
    this.routeMessage(destination, frame.headers, frame.body);
  }

  /** 处理 DISCONNECT 帧 */
  handleDisconnect(socket: WebSocket, frame: StompFrame): void {
    const session = this.getSession(socket);
    if (session && frame.headers['receipt']) {
      this.sendFrame(socket, {
        command: StompCommand.RECEIPT,
        headers: { 'receipt-id': frame.headers['receipt'] },
        body: '',
      });
    }
    this.cleanupSession(socket);
  }

  /**
   * 向指定目标发布消息（供其他模块调用）。
   * @param destination 目标路径，如 /topic/notifications
   * @param body 消息体
   * @param contentType 内容类型（默认 text/plain）
   */
  publish(destination: string, body: string, contentType?: string): void {
    const headers: Record<string, string> = {};
    if (contentType) headers['content-type'] = contentType;
    this.routeMessage(destination, headers, body);
  }

  /** 将消息路由到目标的所有订阅者 */
  private routeMessage(
    destination: string,
    headers: Record<string, string>,
    body: string,
  ): void {
    const destSubs = this.destinations.get(destination);
    if (!destSubs || destSubs.size === 0) {
      this.logger.warn(`目标 ${destination} 无订阅者，消息丢弃`);
      return;
    }

    const messageId = 'msg-' + Date.now();
    let sentCount = 0;

    for (const [, sub] of destSubs) {
      const session = this.sessions.get(sub.sessionId);
      if (
        !session ||
        !session.connected ||
        session.socket.readyState !== WebSocket.OPEN
      )
        continue;

      this.sendFrame(session.socket, {
        command: StompCommand.MESSAGE,
        headers: {
          destination: sub.destination,
          'message-id': messageId + '-' + sub.id,
          subscription: sub.id,
          'content-type': headers['content-type'] || 'text/plain',
          'content-length': String(Buffer.byteLength(body, 'utf-8')),
        },
        body,
      });
      sentCount++;
    }

    if (sentCount > 0) {
      this.logger.debug(
        `消息已发送 → ${destination}（${sentCount} 个订阅者，body ${body.length} 字节）`,
      );
    }
  }

  /** 发送帧到指定 WebSocket */
  private sendFrame(socket: WebSocket, frame: StompFrame): void {
    if (socket.readyState !== WebSocket.OPEN) return;
    const raw = this.frameParser.serialize(frame);
    socket.send(raw);
  }

  /** 发送 ERROR 帧 */
  private sendError(socket: WebSocket, message: string): void {
    this.sendFrame(socket, {
      command: StompCommand.ERROR,
      headers: { message },
      body: message,
    });
  }

  /** 通过 WebSocket 获取会话 */
  private getSession(socket: WebSocket): StompSession | undefined {
    const sessionId = this.socketToSession.get(socket);
    return sessionId ? this.sessions.get(sessionId) : undefined;
  }

  /** 心跳协商 (STOMP 1.2) */
  private negotiateHeartbeat(
    connectFrame: StompFrame,
  ): { outgoing: number; incoming: number } | null {
    const clientHeartbeat = connectFrame.headers['heart-beat'];
    if (!clientHeartbeat) return null;

    const [cx, cy] = clientHeartbeat.split(',').map(Number);
    if (isNaN(cx) || isNaN(cy)) return null;

    const serverOut = this.configService.get<number>(
      'stomp.heartbeatOutgoing',
      10000,
    );
    const serverIn = this.configService.get<number>(
      'stomp.heartbeatIncoming',
      10000,
    );

    return {
      // 服务器发送心跳的频率 = max(serverOut, clientIn)
      outgoing: Math.max(serverOut, cy),
      // 服务器期望客户端发送心跳的频率 = max(serverIn, clientOut)
      incoming: Math.max(serverIn, cx),
    };
  }

  /** 设置会话心跳定时器 */
  private setupHeartbeat(
    session: StompSession,
    config: { outgoing: number; incoming: number },
  ): void {
    if (config.outgoing > 0) {
      session.heartbeatInterval = setInterval(() => {
        if (session.socket.readyState === WebSocket.OPEN) {
          // STOMP 心跳是单独的换行符
          session.socket.send('\n');
        }
      }, config.outgoing);
    }
  }

  /** 清理会话（断开连接或出错时调用） */
  cleanupSession(socket: WebSocket): void {
    const sessionId = this.socketToSession.get(socket);
    if (!sessionId) return;

    const session = this.sessions.get(sessionId);
    if (session) {
      // 清除心跳定时器
      if (session.heartbeatInterval) {
        clearInterval(session.heartbeatInterval);
      }

      // 清除所有订阅
      for (const [, sub] of session.subscriptions) {
        const destSubs = this.destinations.get(sub.destination);
        if (destSubs) {
          destSubs.delete(sub.id);
          if (destSubs.size === 0) {
            this.destinations.delete(sub.destination);
          }
        }
      }

      session.connected = false;
      this.logger.log(`STOMP 会话已清理: ${sessionId}`);
    }

    this.sessions.delete(sessionId);
    this.socketToSession.delete(socket);
  }

  /** 应用关闭时清理所有会话 */
  cleanupAll(): void {
    this.logger.log('清理所有 STOMP 会话...');
    for (const [, session] of this.sessions) {
      if (session.heartbeatInterval) clearInterval(session.heartbeatInterval);
      try {
        session.socket.close(1001, '服务器关闭');
      } catch {
        /* 忽略关闭错误 */
      }
    }
    this.sessions.clear();
    this.socketToSession.clear();
    this.destinations.clear();
    this.logger.log('所有 STOMP 会话已清理');
  }

  /** 获取活跃会话数 */
  getSessionCount(): number {
    return this.sessions.size;
  }

  /** 获取活跃订阅数 */
  getSubscriptionCount(): number {
    let count = 0;
    for (const [, subs] of this.destinations) {
      count += subs.size;
    }
    return count;
  }
}
