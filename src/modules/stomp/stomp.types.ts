import type { WebSocket } from 'ws';

/** STOMP 帧命令 */
export enum StompCommand {
  CONNECT = 'CONNECT',
  CONNECTED = 'CONNECTED',
  SEND = 'SEND',
  SUBSCRIBE = 'SUBSCRIBE',
  UNSUBSCRIBE = 'UNSUBSCRIBE',
  DISCONNECT = 'DISCONNECT',
  MESSAGE = 'MESSAGE',
  RECEIPT = 'RECEIPT',
  ERROR = 'ERROR',
}

/** 解析后的 STOMP 帧 */
export interface StompFrame {
  command: StompCommand;
  headers: Record<string, string>;
  body: string;
}

/** 单个订阅 */
export interface StompSubscription {
  id: string;
  destination: string;
  sessionId: string;
}

/** 客户端会话 */
export interface StompSession {
  id: string;
  socket: WebSocket;
  connected: boolean;
  subscriptions: Map<string, StompSubscription>;
  heartbeatInterval?: ReturnType<typeof setInterval>;
  lastIncomingHeartbeat: number;
  remoteAddress: string;
}
