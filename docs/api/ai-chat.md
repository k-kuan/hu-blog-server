# AI Chat - AI聊天

## 概述

**Base URL**: `http://localhost:3000`
**模块前缀**: `AI Chat`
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

### POST /api/v1/ai/chat/stream

**AI 流式对话**

发送消息并接收 SSE 流式响应。



**SSE 事件类型：**

- `event: content` — 内容块，data: { sessionId, delta, index, result }

- `event: status` — 状态更新，data: { sessionId, stage, message, result }

- `event: error` — 错误，data: { sessionId, code, message, detail }

- `event: done` — 完成，data: { sessionId, finishReason }

| 属性 | 值 |
|------|-----|
| 认证 | 需要认证 — `Authorization: Bearer <token>` |
| Operation ID | `AiChatController_streamChat` |

#### 请求体

Content-Type: `application/json`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| sessionId | string | 否 | 会话ID（用于续接对话，首次对话可不传） |
| content | string | 是 | 用户消息内容 |

#### 请求示例

```json
{}
```

#### 响应

**✅ 200** — SSE 流式响应

**❌ 401** — 未认证

#### cURL 示例

```bash
curl -X POST "http://localhost:3000/api/v1/ai/chat/stream" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## 数据模型

### AiChatRequestDto

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| sessionId | string | 否 | 会话ID（用于续接对话，首次对话可不传） |
| content | string | 是 | 用户消息内容 |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface AiChatRequestDto {
  sessionId?: string;  // 会话ID（用于续接对话，首次对话可不传）
  content: string;  // 用户消息内容
}
```

</details>
