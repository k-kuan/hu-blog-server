import { Module } from '@nestjs/common';
import { DemoController } from './demo.controller';
import {
  DemoService,
  ChineseGreeter,
  EnglishGreeter,
} from './demo.service';
import { GREETER, DEMO_CONFIG, DEMO_API_KEY, DEMO_FACTORY_VALUE } from './demo.constants';
import { Greeter } from './demo.types';

/**
 * ─── Demo 模块 —— 四种 Provider 写法完整示例 ───
 *
 * 每个 { provide: X, useXxx: Y } 都是"告诉 IoC 容器如何创建某个东西"。
 * 注入方（Service）只需要声明"我要什么"，不需要关心"怎么来的"。
 */

@Module({
  controllers: [DemoController],

  // ── providers 数组：IoC 容器的"配方清单" ──
  providers: [
    // ═══════════════════════════════════════════════════════════════
    // 写法 ①：useClass —— 注入一个类实例（默认单例）
    // ═══════════════════════════════════════════════════════════════
    //
    // 简写（最常见）：令牌和实现类是同一个
    DemoService,
    // 等价于: { provide: DemoService, useClass: DemoService }
    //
    // 完整写法：令牌和实现类可以不同（面向接口的关键）
    {
      provide: GREETER,            // 令牌：注入方用 @Inject(GREETER) 匹配
      useClass: ChineseGreeter,    // 实现：容器 new ChineseGreeter() 注入
    },
    // 想换英文？改一行就行：
    // { provide: GREETER, useClass: EnglishGreeter },

    // ═══════════════════════════════════════════════════════════════
    // 写法 ②：useValue —— 注入一个固定值
    // ═══════════════════════════════════════════════════════════════
    //
    // 适用场景：配置对象、常量、Mock 数据
    // 这个值不会 new，原样存储。
    {
      provide: DEMO_CONFIG,
      useValue: {
        appName: 'kk-server',
        version: '1.0.0',
        debug: true,
      } as const,
    },

    // useValue 不限于对象，什么都能放
    {
      provide: DEMO_API_KEY,
      useValue: 'sk-demo-api-key-12345',
    },

    // ═══════════════════════════════════════════════════════════════
    // 写法 ③：useFactory —— 注入工厂函数的返回值
    // ═══════════════════════════════════════════════════════════════
    //
    // 适用场景：需要"聚合/加工其他依赖"才能产生的值
    // inject 数组把别的 provider 注入到工厂函数的参数里
    {
      provide: DEMO_FACTORY_VALUE,
      useFactory: configFactory,
      inject: [DEMO_CONFIG, DEMO_API_KEY], // ① 从容器取这两个值
                                            // ② 按顺序传给 factory(config, apiKey)
    },

    // ═══════════════════════════════════════════════════════════════
    // 写法 ④：useExisting —— 别名（你的项目没用到，此处仅作展示）
    // ═══════════════════════════════════════════════════════════════
    //
    // { provide: 'ALIAS_TOKEN', useExisting: DemoService }
    // 注入 @Inject('ALIAS_TOKEN') 时，实际拿到的是 DemoService 的单例。
  ],
})
export class DemoModule {}

/**
 * useFactory 的函数体
 *
 * 接收 inject 数组注入的依赖作为参数，返回最终注册到容器的值。
 *
 * @param config  ← 来自 inject 的第一个：DEMO_CONFIG
 * @param apiKey  ← 来自 inject 的第二个：DEMO_API_KEY
 */
function configFactory(config: { appName: string; version: string }, apiKey: string): string {
  const masked = apiKey.slice(0, 4) + '***';
  return `应用 ${config.appName} v${config.version} 使用密钥 ${masked}`;
}
