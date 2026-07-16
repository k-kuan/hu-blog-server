import { Module } from '@nestjs/common';
import { StompGateway } from './stomp.gateway';
import { StompService } from './stomp.service';
import { StompFrameParser } from './stomp-frame.parser';
import { StompController } from './stomp.controller';

@Module({
  controllers: [StompController],
  providers: [StompGateway, StompService, StompFrameParser],
  exports: [StompService],
})
export class StompModule {}
