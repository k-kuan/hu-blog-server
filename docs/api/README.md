# KK-Server API 接口文档

> 博客系统后端接口文档
> 版本: 1.0
> Base URL: http://localhost:3000

## 模块目录

| 模块 | 文件 | 接口数 |
|------|------|--------|
| User | [user.md](user.md) | 5 |
| Auth | [auth.md](auth.md) | 2 |
| Blog - 博客 | [blog.md](blog.md) | 5 |
| AiChat | [aichat.md](aichat.md) | 1 |
| Wechat | [wechat.md](wechat.md) | 1 |
| Health | [health.md](health.md) | 1 |
| Demo | [demo.md](demo.md) | 1 |

## 快速开始

### 认证

1. 调用 `POST /auth/login` 获取 JWT Token
2. 在需要认证的请求中加上请求头：`Authorization: Bearer <token>`

### 基础信息

- **Base URL**: `http://localhost:3000`
- **请求体格式**: `application/json`
- **Token 有效期**: 7 天

### 全局错误格式

```json
{
  "statusCode": 400,
  "message": "错误描述",
  "path": "/path",
  "timestamp": "2026-06-24T10:00:00.000Z"
}
```

### HTTP 状态码

| 状态码 | 含义 |
|--------|------|
| 200 | 成功 |
| 201 | 创建成功 |
| 204 | 删除成功 |
| 400 | 请求参数错误 |
| 401 | 未认证（Token 缺失或无效）|
| 403 | 无权访问（非资源所有者）|
| 404 | 资源不存在 |
| 409 | 资源冲突 |
| 429 | 请求频率超限 |
| 500 | 服务器内部错误 |

---

> 此文档由 `npm run docs:api` 自动生成，请勿手动修改。
> 在线 Swagger UI: http://localhost:3000/api-docs
