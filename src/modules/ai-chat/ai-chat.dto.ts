import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class AiChatRequestDto {
  /** 会话ID，用于续接对话，首次对话可不传 */
  @IsOptional()
  @IsString()
  sessionId?: string;

  /** 用户消息内容 */
  @IsNotEmpty()
  @IsString()
  content: string;
}

export interface StatusEvent {
  sessionId: string;
  stage: 'understanding' | 'retrieving' | 'organizing' | 'generating';
  message: string;
  detail?: string;
}

export interface ContentEvent {
  sessionId: string;
  delta: string;
  index: number;
}

export interface ErrorEvent {
  sessionId: string;
  code: 'INVALID_PARAM' | 'SESSION_EXPIRED' | 'RATE_LIMIT' | 'AI_SERVICE_ERROR' | 'INTERNAL_ERROR';
  message: string;
  detail?: string;
}

export interface ThinkEvent {
  code: number;
  sessionId: string;
  isthinking: boolean;
  think: string;
  result: string;
}

export interface DoneEvent {
  sessionId: string;
  finishReason: 'stop' | 'error';
}
