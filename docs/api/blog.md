# Blog - 博客

## 概述

**Base URL**: `http://localhost:3000`
**模块前缀**: `Blog`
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

### GET /blogs

**获取文章列表**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `BlogController_findAll` |

#### 查询参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| page | number | 是 | - | - |
| limit | number | 是 | - | - |

#### 响应

**✅ 200** — 

#### cURL 示例

```bash
curl -X GET "http://localhost:3000/blogs"
```

---

### GET /blogs/{id}

**获取文章详情**

| 属性 | 值 |
|------|-----|
| 认证 | 无需认证 |
| Operation ID | `BlogController_findOne` |

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |

#### 响应

**✅ 200** — 

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| title | string | 是 | - |
| content | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| author | User | 是 | - |

#### cURL 示例

```bash
curl -X GET "http://localhost:3000/blogs/{id}"
```

---

### POST /blogs

**创建文章**

| 属性 | 值 |
|------|-----|
| 认证 | 需要认证 — `Authorization: Bearer <token>` |
| Operation ID | `BlogController_create` |

#### 请求体

Content-Type: `application/json`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 是 | 文章标题，1-200个字符，最小1字符，最大200字符 |
| content | string | 是 | 文章内容，最小1字符 |

#### 请求示例

```json
{}
```

#### 响应

**✅ 201** — 

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| title | string | 是 | - |
| content | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| author | User | 是 | - |

#### cURL 示例

```bash
curl -X POST "http://localhost:3000/blogs" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### PUT /blogs/{id}

**更新文章**

| 属性 | 值 |
|------|-----|
| 认证 | 需要认证 — `Authorization: Bearer <token>` |
| Operation ID | `BlogController_update` |

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |

#### 请求体

Content-Type: `application/json`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 否 | 文章标题，1-200个字符，最小1字符，最大200字符 |
| content | string | 否 | 文章内容，最小1字符 |

#### 请求示例

```json
{}
```

#### 响应

**✅ 200** — 

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| title | string | 是 | - |
| content | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| author | User | 是 | - |

#### cURL 示例

```bash
curl -X PUT "http://localhost:3000/blogs/{id}" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

### DELETE /blogs/{id}

**删除文章**

| 属性 | 值 |
|------|-----|
| 认证 | 需要认证 — `Authorization: Bearer <token>` |
| Operation ID | `BlogController_delete` |

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |

#### 响应

**✅ 200** — 

#### cURL 示例

```bash
curl -X DELETE "http://localhost:3000/blogs/{id}" \
  -H "Authorization: Bearer <token>"
```

---

## 数据模型

### Blog

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | number | 是 | - |
| title | string | 是 | - |
| content | string | 是 | - |
| createdAt | string (ISO 8601) | 是 | - |
| updatedAt | string (ISO 8601) | 是 | - |
| author | User | 是 | - |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface Blog {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: User;
}
```

</details>

### CreateBlogDto

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 是 | 文章标题，1-200个字符，最小1字符，最大200字符 |
| content | string | 是 | 文章内容，最小1字符 |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface CreateBlogDto {
  title: string;  // 文章标题，1-200个字符
  content: string;  // 文章内容
}
```

</details>

### UpdateBlogDto

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 否 | 文章标题，1-200个字符，最小1字符，最大200字符 |
| content | string | 否 | 文章内容，最小1字符 |

<details>
<summary>TypeScript 接口定义</summary>

```typescript
interface UpdateBlogDto {
  title?: string;  // 文章标题，1-200个字符
  content?: string;  // 文章内容
}
```

</details>
