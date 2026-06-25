# Health

## 概述

**Base URL**: `http://localhost:3000`
**模块前缀**: `Health`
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

### GET /health

**检查服务和数据库连接状态**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `HealthController_check` |

#### 响应

**✅ 200** — The Health Check is successful

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | - |
| info | object | 否 | - |
| error | object | 否 | - |
| details | object | 否 | - |

**❌ 503** — The Health Check is not successful

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | - |
| info | object | 否 | - |
| error | object | 否 | - |
| details | object | 否 | - |

#### cURL 示例

```bash
curl -X GET "http://localhost:3000/health"
```

---
