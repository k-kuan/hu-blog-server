import { Controller, Get, Query, Res, Req, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import * as crypto from 'crypto';

@Controller('wechat')
export class WechatController {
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
    // 调试日志：打印微信发来的完整请求
    console.log('[微信验证] 收到请求:', {
      url: req.url,
      signature,
      timestamp,
      nonce,
      echostr: echostr ? echostr.substring(0, 20) + '...' : undefined,
    });

    if (!signature || !timestamp || !nonce || !echostr) {
      console.log('[微信验证] 缺少参数');
      res.status(HttpStatus.BAD_REQUEST).end('missing params');
      return;
    }

    const token = 'hujie';
    const tmpArr = [token, timestamp, nonce].sort();
    const tmpStr = tmpArr.join('');
    const sha1Str = crypto.createHash('sha1').update(tmpStr).digest('hex');

    console.log('[微信验证] 签名对比:', {
      computed: sha1Str,
      received: signature,
      match: sha1Str === signature,
      sorted: tmpArr,
      joined: tmpStr,
    });

    if (sha1Str === signature) {
      console.log('[微信验证] 验证通过，返回 echostr');
      // 使用 end() 发送最纯净的响应，无任何额外字符
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end(echostr);
      return;
    }

    console.log('[微信验证] 签名不匹配');
    res.status(HttpStatus.FORBIDDEN).end('signature mismatch');
  }
}
