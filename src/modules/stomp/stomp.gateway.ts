import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as WebSocket from 'ws';
import { StompService } from './stomp.service';
import { StompFrameParser } from './stomp-frame.parser';
import { StompCommand } from './stomp.types';

@WebSocketGateway({
  path: '/ws',
  cors: {
    origin: '*',
    credentials: true,
  },
})
export class StompGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(StompGateway.name);

  @WebSocketServer()
  server: WebSocket.Server;

  constructor(
    private readonly stompService: StompService,
    private readonly frameParser: StompFrameParser,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: WebSocket.Server) {
    const endpoint = this.configService.get<string>('stomp.endpoint', '/ws');
    const sslEnabled = this.configService.get<boolean>('ssl.enabled', false);
    const port = this.configService.get<number>('app.port', 3000);
    const wsProtocol = sslEnabled ? 'wss' : 'ws';

    this.logger.log(
      `STOMP WebSocket 网关已初始化: ${wsProtocol}://<host>:${port}${endpoint}`,
    );

    server.on('error', (err) => {
      this.logger.error(`WebSocket 服务器错误: ${err.message}`, err.stack);
    });
  }

  handleConnection(client: WebSocket, ...args: any[]) {
    this.logger.debug('新的 WebSocket 连接');

    client.on('message', (data: Buffer | string) => {
      try {
        const raw = typeof data === 'string' ? data : data.toString('utf-8');

        // 心跳（单独的换行符）或空消息
        if (raw === '\n' || raw === '') return;

        const frames = this.frameParser.parse(raw);
        for (const frame of frames) {
          this.dispatchFrame(client, frame);
        }
      } catch (err) {
        this.logger.error(`消息处理错误: ${(err as Error).message}`);
      }
    });

    client.on('error', (err) => {
      this.logger.error(`WebSocket 客户端错误: ${err.message}`);
      this.stompService.cleanupSession(client);
    });

    client.on('close', (code: number, reason: string) => {
      this.logger.debug(
        `WebSocket 客户端断开连接 (code=${code}, reason=${reason})`,
      );
      this.stompService.cleanupSession(client);
    });
  }

  handleDisconnect(client: WebSocket) {
    this.stompService.cleanupSession(client);
  }

  private dispatchFrame(
    client: WebSocket,
    frame: { command: StompCommand; headers: Record<string, string>; body: string },
  ) {
    switch (frame.command) {
      case StompCommand.CONNECT:
      case 'STOMP' as StompCommand: // STOMP 是 CONNECT 的别名
        this.stompService.handleConnect(client, frame);
        break;
      case StompCommand.SUBSCRIBE:
        this.stompService.handleSubscribe(client, frame);
        break;
      case StompCommand.UNSUBSCRIBE:
        this.stompService.handleUnsubscribe(client, frame);
        break;
      case StompCommand.SEND:
        this.stompService.handleSend(client, frame);
        break;
      case StompCommand.DISCONNECT:
        this.stompService.handleDisconnect(client, frame);
        break;
      default:
        this.logger.warn(`未知的 STOMP 命令: ${frame.command}`);
        break;
    }
  }
}
