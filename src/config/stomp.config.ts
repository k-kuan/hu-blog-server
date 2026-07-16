import { registerAs } from '@nestjs/config';

export default registerAs('stomp', () => ({
  /** STOMP WebSocket 端点路径（客户端连接路径） */
  endpoint: process.env.STOMP_ENDPOINT || '/ws',
  /** 服务器心跳发送间隔（毫秒），0 表示禁用 */
  heartbeatOutgoing: parseInt(process.env.STOMP_HEARTBEAT_OUTGOING || '10000', 10),
  /** 服务器期望的客户端心跳间隔（毫秒），0 表示禁用 */
  heartbeatIncoming: parseInt(process.env.STOMP_HEARTBEAT_INCOMING || '10000', 10),
}));
