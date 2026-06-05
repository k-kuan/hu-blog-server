# hu-blog-server

NestJS blog backend with MySQL.

## 启动

```bash
npm install
npm run start:dev
```

服务运行在 `http://localhost:3000`。

## 内网穿透（微信开发调试）

在 Windows Terminal 执行：

```bash
ssh -R 80:localhost:3000 serveo.net
```

运行后会输出一个公网域名，例如 `https://xxx.serveo.net`。将其配置到微信公众平台接口配置信息中（如 `https://xxx.serveo.net/wechat`）即可完成验证。

> **为什么用 serveo 而不是 ngrok？** ngrok 免费版服务器在海外，微信国内机房无法访问；serveo 在国内可达，且无需注册、无需安装客户端。
