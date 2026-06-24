import { Controller, Get } from '@nestjs/common';
import { DemoService } from './demo.service';

/**
 * Demo 控制器 —— 展示不同 provider 注入的效果
 *
 * GET /demo  → 返回一个 JSON，包含四种注入方式的产物
 */
@Controller('demo')
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  @Get()
  getDemo() {
    return this.demoService.getInjectionResults();
  }
}
