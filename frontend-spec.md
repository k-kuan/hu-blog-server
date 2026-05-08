# 前端项目 Spec 文档

## 1. 项目概述
- **项目名称**：hu-blog-frontend
- **技术栈**：umi + ant-design-pro + TypeScript
- **目标**：基于后端 API 实现个人博客系统的前端界面，包括用户认证、文章管理等功能

## 2. 功能模块

### 2.1 用户认证模块
- **注册**：用户注册功能
- **登录**：用户登录功能，获取 JWT 令牌
- **登出**：用户登出功能

### 2.2 文章管理模块
- **文章列表**：分页展示文章列表
- **文章详情**：查看单篇文章详情
- **创建文章**：已登录用户创建新文章
- **编辑文章**：已登录用户编辑自己的文章
- **删除文章**：已登录用户删除自己的文章

## 3. API 接口

### 3.1 认证接口
| 方法 | 路径 | 功能 | 请求体 (JSON) | 成功响应 (200 OK) |
|------|------|------|----------------|-------------------|
| POST | `/auth/register` | 用户注册 | `{"username": "testuser", "email": "test@example.com", "password": "123456"}` | `{"success": true, "message": "注册成功"}` |
| POST | `/auth/login` | 用户登录 | `{"email": "test@example.com", "password": "123456"}` | `{"access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}` |

### 3.2 文章接口
| 方法 | 路径 | 功能 | 请求体 (JSON) | 成功响应 (200 OK) |
|------|------|------|----------------|-------------------|
| GET | `/blogs` | 获取文章列表（分页） | N/A（查询参数：`page`、`limit`） | `{"data": [{"id": 1, "title": "文章标题", "content": "文章内容", "createdAt": "2026-04-16T03:36:01Z", "updatedAt": "2026-04-16T03:36:01Z", "userId": 1}], "total": 1, "page": 1, "limit": 10}` |
| GET | `/blogs/:id` | 获取文章详情 | N/A | `{"id": 1, "title": "文章标题", "content": "文章内容", "createdAt": "2026-04-16T03:36:01Z", "updatedAt": "2026-04-16T03:36:01Z", "userId": 1}` |
| POST | `/blogs` | 创建文章 | `{"title": "新文章标题", "content": "新文章内容"}` | `{"id": 2, "title": "新文章标题", "content": "新文章内容", "createdAt": "2026-04-16T03:36:01Z", "updatedAt": "2026-04-16T03:36:01Z", "userId": 1}` |
| PUT | `/blogs/:id` | 编辑文章 | `{"title": "修改后的标题", "content": "修改后的内容"}` | `{"id": 1, "title": "修改后的标题", "content": "修改后的内容", "createdAt": "2026-04-16T03:36:01Z", "updatedAt": "2026-04-16T03:36:01Z", "userId": 1}` |
| DELETE | `/blogs/:id` | 删除文章 | N/A | `{"success": true, "message": "删除成功"}` |

## 4. 数据结构

### 4.1 用户相关
```typescript
// 注册请求
interface RegisterRequest {
  username: string; // 3-20 字符
  email: string; // 邮箱格式
  password: string; // 6-20 字符
}

// 登录请求
interface LoginRequest {
  email: string; // 邮箱格式
  password: string; // 密码
}

// 登录响应
interface LoginResponse {
  access_token: string; // JWT 令牌，过期时间 7 天
}

// 用户信息（从 JWT 令牌中解析）
interface UserInfo {
  id: number;
  username: string;
  email: string;
}
```

### 4.2 文章相关
```typescript
// 文章实体
interface Blog {
  id: number;
  title: string;
  content: string;
  createdAt: string; // ISO 日期字符串
  updatedAt: string; // ISO 日期字符串
  userId: number;
}

// 文章列表响应
interface BlogListResponse {
  data: Blog[];
  total: number;
  page: number;
  limit: number;
}

// 创建/编辑文章请求
interface BlogCreateRequest {
  title: string;
  content: string;
}
```

## 5. 页面和组件

### 5.1 页面
- **登录页**：`/user/login` - 用户登录界面
- **注册页**：`/user/register` - 用户注册界面
- **文章列表页**：`/blogs` - 文章列表，支持分页
- **文章详情页**：`/blogs/:id` - 文章详情
- **创建文章页**：`/blogs/create` - 已登录用户创建文章
- **编辑文章页**：`/blogs/:id/edit` - 已登录用户编辑文章

### 5.2 组件
- **登录表单**：处理用户登录逻辑
- **注册表单**：处理用户注册逻辑
- **文章列表**：展示文章列表，支持分页
- **文章卡片**：展示单篇文章的基本信息
- **文章编辑器**：用于创建和编辑文章
- **导航栏**：展示网站导航，包含登录/登出按钮

## 6. 认证流程

1. **登录**：用户输入邮箱和密码，调用 `/auth/login` 接口获取 JWT 令牌
2. **存储令牌**：将获取到的 JWT 令牌存储在 localStorage 或 sessionStorage 中
3. **请求认证**：在后续的请求中，在请求头中添加 `Authorization: Bearer <token>`
4. **登出**：清除存储的 JWT 令牌
5. **权限控制**：
   - 未登录用户：只能访问登录页、注册页和文章列表页
   - 已登录用户：可以访问所有页面，包括创建/编辑/删除文章

## 7. 错误处理

- **401 Unauthorized**：未认证或令牌无效，跳转到登录页
- **403 Forbidden**：无权限操作，显示错误提示
- **404 Not Found**：资源不存在，显示错误提示
- **409 Conflict**：资源冲突（如用户名已存在），显示错误提示
- **500 Internal Server Error**：服务器内部错误，显示错误提示

## 8. 环境配置

- **开发环境**：API 基础 URL 为 `http://localhost:3000`
- **生产环境**：根据实际部署情况配置 API 基础 URL

## 9. 部署建议

- **构建**：执行 `npm run build` 生成生产环境代码
- **部署**：将构建产物部署到静态文件服务器
- **CORS**：确保后端服务器配置了 CORS 允许前端域名访问

## 10. 注意事项

- **JWT 令牌过期**：令牌过期时间为 7 天，过期后需要重新登录
- **密码安全**：前端输入密码时应使用密码输入框，避免明文显示
- **文章内容**：建议使用富文本编辑器处理文章内容
- **分页**：文章列表需要实现分页功能，默认每页 10 条数据

---

此 Spec 文档基于 `hu-blog-server` 项目的现有功能编写，前端项目可根据此文档进行开发和联调。