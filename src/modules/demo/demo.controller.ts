import { Controller, Get } from '@nestjs/common';
import { DemoService } from './demo.service';

/** Demo - 示例 */
@Controller('demo')
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  /** 展示 NestJS 依赖注入的多种方式 */
  @Get()
  getDemo() {
    return this.demoService.getInjectionResults();
  }
}
