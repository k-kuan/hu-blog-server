import { Controller, Post, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { StompService } from './stomp.service';

@ApiTags('STOMP')
@Controller('api/v1/stomp')
export class StompController {
  private readonly logger = new Logger(StompController.name);

  constructor(private readonly stompService: StompService) {}

  @Post('start-publish')
  @ApiOperation({ summary: '开始向 /topic/msg 推送测试数据（30秒）' })
  startPublish(): { ok: boolean; message: string } {
    const total = 15;
    const subCount = this.stompService.getSubscriptionCount();
    const sessionCount = this.stompService.getSessionCount();

    this.logger.log(`收到推送请求 — 会话: ${sessionCount}, 订阅: ${subCount}`);

    if (subCount === 0) {
      this.logger.warn('没有活跃的 STOMP 订阅者，消息将无法送达');
      return {
        ok: false,
        message: `没有订阅者（会话: ${sessionCount}, 订阅: ${subCount}），请先在前端页面连接并订阅 /topic/msg`,
      };
    }

    let count = 0;

    // 立即发第一条
    this.pushData(count);
    count++;

    // 每2秒发一条
    const timer = setInterval(() => {
      if (count >= total) {
        clearInterval(timer);
        this.logger.log('推送结束');
        this.stompService.publish(
          '/topic/msg',
          JSON.stringify({ type: 'done', message: '推送结束' }),
        );
        return;
      }
      this.pushData(count);
      count++;
    }, 2000);

    return { ok: true, message: `开始推送，共 ${total} 条，间隔 2 秒，当前订阅者: ${subCount}` };
  }

  private pushData(index: number) {
    const now = new Date();
    const events = [
      { type: 'sensor', name: '温度传感器 A', value: (25 + Math.random() * 15).toFixed(1) + '°C' },
      { type: 'sensor', name: '湿度传感器 B', value: (40 + Math.random() * 40).toFixed(1) + '%' },
      { type: 'system', name: 'CPU 使用率', value: (10 + Math.random() * 70).toFixed(1) + '%' },
      { type: 'system', name: '内存使用率', value: (30 + Math.random() * 50).toFixed(1) + '%' },
      { type: 'trade', name: 'BTC/USDT', value: (65000 + Math.random() * 2000).toFixed(2) },
      { type: 'trade', name: 'ETH/USDT', value: (3400 + Math.random() * 200).toFixed(2) },
    ];
    const event = events[index % events.length];

    const payload = {
      id: index + 1,
      type: event.type,
      name: event.name,
      value: event.value,
      serverTime: now.toLocaleString('zh-CN', { hour12: false }),
      isoTime: now.toISOString(),
      message: `[${event.type}] ${event.name}: ${event.value}`,
    };
    this.stompService.publish('/topic/msg', JSON.stringify(payload));
  }
}
