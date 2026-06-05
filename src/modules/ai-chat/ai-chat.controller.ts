import { Controller, Post, Body, Res, UseGuards, Req, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { AiChatService } from './ai-chat.service';
import { AiChatRequestDto } from './ai-chat.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/v1/ai/chat')
export class AiChatController {
  constructor(private readonly aiChatService: AiChatService) {}

  @Post('stream')
  @UseGuards(JwtAuthGuard)
  async streamChat(
    @Body() request: AiChatRequestDto,
    @Res() response: Response,
    @Req() req: any,
  ) {
    response.setHeader('Content-Type', 'text/event-stream; charset=UTF-8');
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.status(HttpStatus.OK);

    const stream = this.aiChatService.streamChat(request);

    try {
      for await (const chunk of stream) {
        response.write(chunk);
      }
    } catch (error) {
      const errorEvent = `event: error\ndata: ${JSON.stringify({
        sessionId: request.sessionId || 'unknown',
        code: 'INTERNAL_ERROR',
        message: '内部服务器错误',
        detail: error.message,
      })}\n\n`;
      response.write(errorEvent);
    } finally {
      response.end();
    }
  }
}