/**
 * 演示 useClass —— 接口 + 多实现
 *
 * 注入一个接口类型，实际运行时由 provide 决定用哪个实现类。
 * 这是 useClass 最典型的场景：换实现不换接口。
 */

export interface Greeter {
  greet(name: string): string;
}
