/**
 * Demo 模块 —— 字符串令牌常量
 *
 * 为什么需要字符串令牌？
 * TypeScript 的 interface 编译后会被擦除，无法作为运行时 key。
 * 所以注入"非类"的东西（接口、普通对象、字符串、工厂返回值），
 * 必须用字符串令牌，搭配 @Inject('TOKEN')。
 */
export const DEMO_CONFIG = 'DEMO_CONFIG';
export const DEMO_API_KEY = 'DEMO_API_KEY';
export const DEMO_FACTORY_VALUE = 'DEMO_FACTORY_VALUE';
export const GREETER = 'GREETER'; // ← 接口无法当令牌，用字符串代替

/** 配置对象的结构 */
export interface DemoConfig {
  appName: string;
  version: string;
  debug: boolean;
}
