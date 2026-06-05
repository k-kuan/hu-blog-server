import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class AiChatRequestDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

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

export interface DoneEvent {
  sessionId: string;
  finishReason: 'stop' | 'error';
}