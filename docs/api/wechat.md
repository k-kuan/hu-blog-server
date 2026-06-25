# Wechat

## 概述

**Base URL**: `http://localhost:3000`
**模块前缀**: `Wechat`
**接口数量**: 1

## 通用说明

### 认证方式

需要认证的接口在请求头中携带 JWT Token：

```
Authorization: Bearer <token>
```

Token 通过 `POST /auth/login` 接口获取，有效期 7 天。

### 全局错误响应格式

所有接口的错误响应格式统一为：

```json
{
  "statusCode": 400,
  "message": "错误描述",
  "path": "/path",
  "timestamp": "2026-06-24T10:00:00.000Z"
}
```

### 全局请求头

| 请求头 | 值 | 说明 |
|--------|-----|------|
| `Content-Type` | `application/json` | POST/PUT 请求体格式 |
| `Authorization` | `Bearer <token>` | JWT 认证（受保护接口） |

## 接口列表

### GET /wechat

**微信公众平台服务器配置验证**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `WechatController_verify` |

#### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| signature | string | 是 | - | - |
| timestamp | string | 是 | - | - |
| nonce | string | 是 | - | - |
| echostr | string | 是 | - | - |

#### 响应

**✅ 200** — 

#### cURL 示例

```bash
curl -X GET "http://localhost:3000/wechat"
```

---
