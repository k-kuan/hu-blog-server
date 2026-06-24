import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

/**
 * 日志记录中间件
 *
 * 在每个请求进入时记录：
 * - 请求方法（GET/POST/PUT/DELETE）
 * - 请求路径
 * - 客户端 IP
 * - 响应状态码
 * - 请求耗时
 */
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    // ── 1. 请求进来时：记录开始时间 ──
    const startTime = Date.now();
    const { method, originalUrl, ip } = req;

    // ── 2. 监听响应 finish 事件 ──
    //    响应发完后才触发，此时 statusCode 和耗时都已确定
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const { statusCode } = res;

      // 根据状态码选择日志级别
      const logMessage = `${method} ${originalUrl} ${statusCode} ${duration}ms - ${ip}`;

      if (statusCode >= 500) {
        this.logger.error(logMessage);
      } else if (statusCode >= 400) {
        this.logger.warn(logMessage);
      } else {
        this.logger.log(logMessage);
      }
    });

    // ── 3. 调用 next() 放行 ──
    //    把控制权交给下一个中间件/守卫/管道/控制器
    next();
  }
}
