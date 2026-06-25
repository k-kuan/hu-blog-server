# User

## 概述

**Base URL**: `http://localhost:3000`
**模块前缀**: `User`
**接口数量**: 5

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

### GET /users

**获取所有用户列表（含博客列表，不含密码）**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `UserController_findAll` |

#### 响应

**✅ 200** — 

#### cURL 示例

```bash
curl -X GET "http://localhost:3000/users"
```

---

### GET /users/{id}

**获取指定用户信息**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `UserController_findOne` |

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |

#### 响应

**✅ 200** — 

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| username | string | 是 | - |
| password | string | 是 | @Exclude 会触发 Swagger 插件自动隐藏此字段 |
| email | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| blogs | Blog[] | 是 | - |

#### cURL 示例

```bash
curl -X GET "http://localhost:3000/users/{id}"
```

---

### POST /users

**创建用户**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `UserController_create` |

#### 响应

**✅ 201** — 

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| username | string | 是 | - |
| password | string | 是 | @Exclude 会触发 Swagger 插件自动隐藏此字段 |
| email | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| blogs | Blog[] | 是 | - |

#### cURL 示例

```bash
curl -X POST "http://localhost:3000/users"
```

---

### PUT /users/{id}

**更新用户信息，需要登录**

| 属性 | 值 |
|------|-----|
| 认证 | 需要认证 — `Authorization: Bearer <token>` |
| Operation ID | `UserController_update` |

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |

#### 请求体

Content-Type: `application/json`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 否 | 用户名，3-20个字符，最小3字符，最大20字符 |
| email | string | 否 | 邮箱地址 |

#### 请求示例

```json
{}
```

#### 响应

**✅ 200** — 

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| username | string | 是 | - |
| password | string | 是 | @Exclude 会触发 Swagger 插件自动隐藏此字段 |
| email | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| blogs | Blog[] | 是 | - |

#### cURL 示例

```bash
curl -X PUT "http://localhost:3000/users/{id}" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### DELETE /users/{id}

**删除用户，需要登录**

| 属性 | 值 |
|------|-----|
| 认证 | 需要认证 — `Authorization: Bearer <token>` |
| Operation ID | `UserController_delete` |

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |

#### 响应

**✅ 200** — 

#### cURL 示例

```bash
curl -X DELETE "http://localhost:3000/users/{id}" \
  -H "Authorization: Bearer <token>"
```

---

## 数据模型

### User

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| username | string | 是 | - |
| password | string | 是 | @Exclude 会触发 Swagger 插件自动隐藏此字段 |
| email | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| blogs | Blog[] | 是 | - |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface User {
  id: number;
  username: string;
  password: string;  // @Exclude 会触发 Swagger 插件自动隐藏此字段
  email: string;
  createdAt: string;
  updatedAt: string;
  blogs: Blog[];
}
```

</details>

### UpdateUserDto

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| username | string | 否 | 用户名，3-20个字符，最小3字符，最大20字符 |
| email | string | 否 | 邮箱地址 |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface UpdateUserDto {
  username?: string;  // 用户名，3-20个字符
  email?: string;  // 邮箱地址
}
```

</details>
