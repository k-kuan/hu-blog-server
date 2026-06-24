import { Injectable, Inject, Logger } from '@nestjs/common';
import { DEMO_CONFIG, DEMO_API_KEY, DEMO_FACTORY_VALUE, GREETER, DemoConfig } from './demo.constants';
import { Greeter } from './demo.types';

/**
 * ─── 示例 1：useClass 注入（类令牌） ───
 *
 * Greeter 是一个接口，这里提供中文实现。
 * IoC 容器根据模块里 providers 的配置，决定注入哪个实现类。
 */
@Injectable()
export class ChineseGreeter implements Greeter {
  greet(name: string): string {
    return `你好，${name}！`;
  }
}

/**
 * 备用实现：如果项目要切英文，只需改模块 providers 里的 useClass。
 */
@Injectable()
export class EnglishGreeter implements Greeter {
  greet(name: string): string {
    return `Hello, ${name}!`;
  }
}

/**
 * ─── DemoService：汇聚所有注入方式 ───
 *
 * 这个 Service 的构造函数同时演示了 4 种 provider 注入方式，
 * 依次对应 useValue、useFactory、useClass、标准简写。
 */
@Injectable()
export class DemoService {
  private readonly logger = new Logger(DemoService.name);

  constructor(
    /**
     * ① useValue 注入 —— 依赖字符串令牌
     *
     * 模块里这样注册：
     *   { provide: 'DEMO_CONFIG', useValue: { appName: 'kk-server', version: '1.0.0', debug: true } }
     *
     * 容器看到 @Inject('DEMO_CONFIG') → 去 providers 里找 provide: 'DEMO_CONFIG' → 返回 useValue。
     * 如果没有 @Inject()，IoC 容器无法根据字符串推断类型。
     */
    @Inject(DEMO_CONFIG) private readonly config: DemoConfig,

    /**
     * ② useValue 注入 —— 简单值
     *
     * 模块里：
     *   { provide: 'DEMO_API_KEY', useValue: 'sk-abc123xyz' }
     *
     * useValue 可以是任何值：对象、字符串、数字、函数……都不需要实例化。
     */
    @Inject(DEMO_API_KEY) private readonly apiKey: string,

    /**
     * ③ useFactory 注入 —— 工厂函数返回值
     *
     * 模块里：
     *   {
     *     provide: 'DEMO_FACTORY_VALUE',
     *     useFactory: (config: DemoConfig, apiKey: string) => {
     *       return `应用 ${config.appName} 使用密钥 ${apiKey.slice(0, 4)}***`;
     *     },
     *     inject: ['DEMO_CONFIG', 'DEMO_API_KEY'],  ← 把另外两个 provider 注入工厂
     *   }
     *
     * useFactory 适合"需要计算/聚合其他依赖才能生成的"值。
     */
    @Inject(DEMO_FACTORY_VALUE) private readonly factoryResult: string,

    /**
     * ④ useClass 注入 —— 面向接口编程
     *
     * 这里声明的类型是 Greeter（接口），但运行时实际注入的是 useClass 指定的实现类。
     * 模块里：
     *   { provide: Greeter, useClass: ChineseGreeter }
     *
     * 注意：接口在编译后会被擦除，所以这里必须用自定义 provider，
     * 不能用简写 providers: [Greeter]（因为接口没有对应的运行时类）。
     * 这里用了 @Inject('Greeter') 来匹配字符串令牌。
     * （实际上为了类型安全，通常把 Greeter 声明为抽象类而不是接口）
     */
    @Inject(GREETER) private readonly greeter: Greeter,
  ) {}

  /** 综合返回所有注入结果，证明它们都生效了 */
  getInjectionResults() {
    return {
      // ① useValue：配置对象
      fromUseValueConfig: this.config,

      // ② useValue：简单值
      fromUseValueApiKey: this.apiKey,

      // ③ useFactory：工厂函数算出
      fromUseFactory: this.factoryResult,

      // ④ useClass：面向接口的实现
      fromUseClassGreeting: this.greeter.greet('开发者'),
    };
  }
}
