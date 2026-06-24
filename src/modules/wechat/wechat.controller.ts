import { Controller, Get, Query, Res, Req, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { WechatService } from './wechat.service';

@Controller('wechat')
export class WechatController {
  private readonly logger = new Logger(WechatController.name);

  constructor(private readonly wechatService: WechatService) {}

  /**
   * 微信服务号测试号接口配置信息验证
   * GET /wechat?signature=xxx&timestamp=xxx&nonce=xxx&echostr=xxx
   */
  @Get()
  verify(
    @Query('signature') signature: string,
    @Query('timestamp') timestamp: string,
    @Query('nonce') nonce: string,
    @Query('echostr') echostr: string,
    @Req() req: Request,
    @Res() res: Response,
  ): void {
    this.logger.log(`收到微信验证请求: ${req.url}`);

    if (!signature || !timestamp || !nonce || !echostr) {
      this.logger.warn('微信验证缺少参数');
      res.status(HttpStatus.BAD_REQUEST).end('missing params');
      return;
    }

    if (this.wechatService.verifySignature(signature, timestamp, nonce)) {
      this.logger.log('微信验证通过');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(echostr);
      return;
    }

    this.logger.warn('微信签名不匹配');
    res.status(HttpStatus.FORBIDDEN).end('signature mismatch');
  }
}
