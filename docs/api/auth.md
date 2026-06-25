# Auth

## 概述

**Base URL**: `http://localhost:3000`
**模块前缀**: `Auth`
**接口数量**: 2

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

### POST /auth/login

**用户登录，返回 JWT Token**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `AuthController_login` |

#### 请求体

Content-Type: `application/json`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| email | string | 是 | 邮箱地址 |
| password | string | 是 | 密码 |

#### 请求示例

```json
{}
```

#### 响应

**✅ 201** — 

#### cURL 示例

```bash
curl -X POST "http://localhost:3000/auth/login" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### POST /auth/register

**用户注册，用户名和邮箱不可重复**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `AuthController_register` |

#### 请求体

Content-Type: `application/json`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名，3-20个字符，最小3字符，最大20字符 |
| email | string | 是 | 邮箱地址 |
| password | string | 是 | 密码，6-20个字符，最小6字符，最大20字符 |

#### 请求示例

```json
{}
```

#### 响应

**✅ 201** — 

#### cURL 示例

```bash
curl -X POST "http://localhost:3000/auth/register" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## 数据模型

### LoginDto

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| email | string | 是 | 邮箱地址 |
| password | string | 是 | 密码 |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface LoginDto {
  email: string;  // 邮箱地址
  password: string;  // 密码
}
```

</details>

### RegisterDto

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 是 | 用户名，3-20个字符，最小3字符，最大20字符 |
| email | string | 是 | 邮箱地址 |
| password | string | 是 | 密码，6-20个字符，最小6字符，最大20字符 |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface RegisterDto {
  username: string;  // 用户名，3-20个字符
  email: string;  // 邮箱地址
  password: string;  // 密码，6-20个字符
}
```

</details>
