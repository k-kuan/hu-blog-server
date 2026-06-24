import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class WechatService {
  private readonly logger = new Logger(WechatService.name);
  private readonly token: string;

  constructor(private configService: ConfigService) {
    this.token = this.configService.get<string>('app.wechatToken', 'hujie');
  }

  /**
   * 验证微信服务器签名
   * @returns true 表示验证通过
   */
  verifySignature(signature: string, timestamp: string, nonce: string): boolean {
    const tmpArr = [this.token, timestamp, nonce].sort();
    const tmpStr = tmpArr.join('');
    const sha1Str = crypto.createHash('sha1').update(tmpStr).digest('hex');

    this.logger.debug('微信签名验证', {
      computed: sha1Str,
      received: signature,
      match: sha1Str === signature,
    });

    return sha1Str === signature;
  }
}
