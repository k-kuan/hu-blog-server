/**
 * API 文档生成脚本
 *
 * 使用方式：
 *   1. 启动开发服务器：npm run start:dev
 *   2. 运行脚本：npm run docs:api
 *   3. 生成的 MD 文件位于 docs/api/ 目录
 *
 * 原理：从运行中的 NestJS 服务获取 OpenAPI JSON（Swagger），按 tag 分组生成 MD 文件。
 */

import * as fs from 'fs';
import * as path from 'path';

// ========== 配置 ==========
const BASE_URL = process.env.API_URL || 'http://localhost:3000';
const OUTPUT_DIR = path.join(__dirname, '..', 'docs', 'api');
const SWAGGER_JSON_PATH = '/api-docs-json';

// ========== 类型定义 ==========
interface OpenApiSpec {
  openapi: string;
  info: { title: string; version: string; description?: string };
  paths: Record<string, PathItem>;
  components?: {
    schemas?: Record<string, SchemaObject>;
  };
}

interface PathItem {
  get?: OperationObject;
  post?: OperationObject;
  put?: OperationObject;
  delete?: OperationObject;
  patch?: OperationObject;
}

interface OperationObject {
  tags?: string[];
  summary?: string;
  description?: string;
  operationId?: string;
  parameters?: ParameterObject[];
  requestBody?: RequestBodyObject;
  responses?: Record<string, ResponseObject>;
  security?: Array<Record<string, string[]>>;
}

interface ParameterObject {
  name: string;
  in: 'path' | 'query' | 'header';
  required?: boolean;
  description?: string;
  schema?: SchemaObject;
}

interface RequestBodyObject {
  description?: string;
  required?: boolean;
  content?: Record<string, { schema?: SchemaObject }>;
}

interface ResponseObject {
  description: string;
  content?: Record<string, { schema?: SchemaObject; example?: any }>;
}

interface SchemaObject {
  type?: string;
  properties?: Record<string, SchemaObject>;
  required?: string[];
  example?: any;
  items?: SchemaObject;
  $ref?: string;
  allOf?: SchemaObject[];
  oneOf?: SchemaObject[];
  enum?: string[];
  description?: string;
  format?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
}

// ========== 工具函数 ==========

/** HTTP 方法排序权重 */
const methodOrder: Record<string, number> = {
  GET: 1,
  POST: 2,
  PUT: 3,
  PATCH: 4,
  DELETE: 5,
};

/** 解析 $ref 引用路径，如 #/components/schemas/CreateBlogDto → CreateBlogDto */
function resolveRefName(ref: string): string {
  return ref.split('/').pop() || ref;
}

/** 获取指定 schema 的所有引用（递归），用于生成数据模型章节 */
function collectSchemaRefs(schema: SchemaObject | undefined, collected: Set<string>): void {
  if (!schema) return;

  if (schema.$ref) {
    collected.add(resolveRefName(schema.$ref));
    return;
  }

  if (schema.properties) {
    for (const prop of Object.values(schema.properties)) {
      collectSchemaRefs(prop, collected);
    }
  }

  if (schema.items) {
    collectSchemaRefs(schema.items, collected);
  }

  if (schema.allOf) {
    for (const s of schema.allOf) {
      collectSchemaRefs(s, collected);
    }
  }

  if (schema.oneOf) {
    for (const s of schema.oneOf) {
      collectSchemaRefs(s, collected);
    }
  }
}

/** 将 OpenAPI 类型转为 Markdown 友好的类型表示 */
function schemaToTypeString(schema: SchemaObject | undefined, spec: OpenApiSpec): string {
  if (!schema) return 'any';

  if (schema.$ref) {
    return resolveRefName(schema.$ref);
  }

  if (schema.enum) {
    return schema.enum.map((v) => `\`"${v}"\``).join(' | ');
  }

  switch (schema.type) {
    case 'string':
      if (schema.format === 'date-time' || schema.format === 'date') return 'string (ISO 8601)';
      return 'string';
    case 'integer':
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'array':
      return `${schemaToTypeString(schema.items, spec)}[]`;
    case 'object':
      if (schema.properties) {
        const props = Object.entries(schema.properties)
          .map(([key, prop]) => `  ${key}${schema.required?.includes(key) ? '' : '?'}: ${schemaToTypeString(prop, spec)}`)
          .join('\n');
        return `{\n${props}\n}`;
      }
      return 'object';
    default:
      return schema.type || 'any';
  }
}

/** 生成 properties 表格 */
function generatePropertiesTable(
  schema: SchemaObject | undefined,
  spec: OpenApiSpec,
): string {
  if (!schema) return '';

  // 解析 $ref
  if (schema.$ref) {
    const refName = resolveRefName(schema.$ref);
    const resolved = spec.components?.schemas?.[refName];
    if (resolved) return generatePropertiesTable(resolved, spec);
    return '';
  }

  if (!schema.properties) return '';

  const rows: string[] = [];
  const requiredFields = schema.required || [];

  for (const [name, prop] of Object.entries(schema.properties)) {
    const required = requiredFields.includes(name) ? '是' : '否';
    const type = prop.enum
      ? prop.enum.map((v) => `\`"${v}"\``).join(' \\| ')
      : schemaToTypeString(prop, spec);
    const desc = [prop.description, prop.minLength ? `最小${prop.minLength}字符` : '', prop.maxLength ? `最大${prop.maxLength}字符` : '']
      .filter(Boolean)
      .join('，');
    rows.push(`| ${name} | ${type} | ${required} | ${desc || '-'} |`);
  }

  if (rows.length === 0) return '';

  return `| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
${rows.join('\n')}`;
}

/** 生成 curl 示例 */
function generateCurlExample(
  method: string,
  path: string,
  operation: OperationObject,
): string {
  const lines: string[] = [];
  const m = method.toUpperCase();
  const url = `${BASE_URL}${path}`;

  // 基础命令
  let curl = `curl -X ${m} "${url}"`;

  // 认证头
  if (operation.security && operation.security.length > 0) {
    curl += ` \\\n  -H "Authorization: Bearer <token>"`;
  }

  // Content-Type
  if (operation.requestBody) {
    curl += ` \\\n  -H "Content-Type: application/json"`;
  }

  // 请求体
  if (operation.requestBody?.content?.['application/json']?.schema) {
    const schema = operation.requestBody.content['application/json'].schema;
    const example = generateBodyExample(schema);
    curl += ` \\\n  -d '${escapeCurlData(JSON.stringify(example, null, 2))}'`;
  }

  return '```bash\n' + curl + '\n```';
}

/** 从 schema 生成示例 body */
function generateBodyExample(schema: SchemaObject | undefined): any {
  if (!schema) return {};

  if (schema.example) return schema.example;

  if (schema.properties) {
    const example: Record<string, any> = {};
    for (const [name, prop] of Object.entries(schema.properties)) {
      if (prop.example !== undefined) {
        example[name] = prop.example;
      } else if (prop.type === 'string') {
        if (prop.format === 'email' || name === 'email') example[name] = 'user@example.com';
        else example[name] = 'string';
      } else if (prop.type === 'number' || prop.type === 'integer') {
        example[name] = 1;
      } else if (prop.type === 'boolean') {
        example[name] = true;
      } else if (prop.type === 'array') {
        example[name] = [];
      } else if (prop.type === 'object') {
        example[name] = generateBodyExample(prop);
      } else {
        example[name] = 'string';
      }
    }
    return example;
  }

  return {};
}

function escapeCurlData(json: string): string {
  return json.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/** 获取认证说明 */
function getAuthDescription(operation: OperationObject): string {
  if (operation.security && operation.security.length > 0) {
    return '需要认证 — `Authorization: Bearer <token>`';
  }
  return '无需认证';
}

// ========== 核心逻辑 ==========

/** 按 tag 分组接口 */
function groupByTag(spec: OpenApiSpec): Map<string, Array<{ method: string; path: string; operation: OperationObject }>> {
  const groups = new Map<string, Array<{ method: string; path: string; operation: OperationObject }>>();

  for (const [routePath, pathItem] of Object.entries(spec.paths)) {
    for (const method of ['get', 'post', 'put', 'delete', 'patch'] as const) {
      const operation = pathItem[method];
      if (!operation) continue;

      const tag = operation.tags?.[0] || 'Default';
      if (!groups.has(tag)) {
        groups.set(tag, []);
      }
      groups.get(tag)!.push({ method: method.toUpperCase(), path: routePath, operation });
    }
  }

  // 按方法排序
  for (const [, endpoints] of groups) {
    endpoints.sort((a, b) => {
      const orderDiff = (methodOrder[a.method] || 99) - (methodOrder[b.method] || 99);
      if (orderDiff !== 0) return orderDiff;
      return a.path.localeCompare(b.path);
    });
  }

  return groups;
}

/** 获取该 tag 相关的 schemas */
function getRelevantSchemas(
  endpoints: Array<{ method: string; path: string; operation: OperationObject }>,
  spec: OpenApiSpec,
): string[] {
  const collected = new Set<string>();

  for (const { operation } of endpoints) {
    // 请求体
    const reqSchema = operation.requestBody?.content?.['application/json']?.schema;
    collectSchemaRefs(reqSchema, collected);

    // 响应
    if (operation.responses) {
      for (const resp of Object.values(operation.responses)) {
        const respSchema = resp.content?.['application/json']?.schema;
        collectSchemaRefs(respSchema, collected);
      }
    }
  }

  return Array.from(collected).filter((name) => spec.components?.schemas?.[name]);
}

/** 生成单个模块的 MD 内容 */
function generateModuleMd(
  tag: string,
  endpoints: Array<{ method: string; path: string; operation: OperationObject }>,
  spec: OpenApiSpec,
): string {
  const tagName = tag.split(' - ')[0];
  const tagDesc = tag.includes(' - ') ? tag.split(' - ')[1] : tag;
  const lines: string[] = [];

  // 标题
  lines.push(`# ${tag}`);
  lines.push('');

  // 概述
  lines.push('## 概述');
  lines.push('');
  lines.push(`**Base URL**: \`${BASE_URL}\``);
  lines.push(`**模块前缀**: \`${tagName}\``);
  lines.push(`**接口数量**: ${endpoints.length}`);
  lines.push('');

  // 通用说明
  lines.push('## 通用说明');
  lines.push('');
  lines.push('### 认证方式');
  lines.push('');
  lines.push('需要认证的接口在请求头中携带 JWT Token：');
  lines.push('');
  lines.push('```');
  lines.push('Authorization: Bearer <token>');
  lines.push('```');
  lines.push('');
  lines.push('Token 通过 `POST /auth/login` 接口获取，有效期 7 天。');
  lines.push('');

  lines.push('### 全局错误响应格式');
  lines.push('');
  lines.push('所有接口的错误响应格式统一为：');
  lines.push('');
  lines.push('```json');
  lines.push(JSON.stringify({ statusCode: 400, message: '错误描述', path: '/path', timestamp: '2026-06-24T10:00:00.000Z' }, null, 2));
  lines.push('```');
  lines.push('');

  lines.push('### 全局请求头');
  lines.push('');
  lines.push('| 请求头 | 值 | 说明 |');
  lines.push('|--------|-----|------|');
  lines.push('| `Content-Type` | `application/json` | POST/PUT 请求体格式 |');
  lines.push('| `Authorization` | `Bearer <token>` | JWT 认证（受保护接口） |');
  lines.push('');

  // 接口列表
  lines.push('## 接口列表');
  lines.push('');

  for (const { method, path, operation } of endpoints) {
    const summary = operation.summary || '';
    const desc = operation.description || '';

    lines.push(`### ${method} ${path}`);
    lines.push('');

    if (summary) {
      lines.push(`**${summary}**`);
      lines.push('');
    }
    if (desc) {
      lines.push(desc.replace(/\n/g, '\n\n'));
      lines.push('');
    }

    // 基本信息
    lines.push('| 属性 | 值 |');
    lines.push('|------|-----|');
    lines.push(`| 认证 | ${getAuthDescription(operation)} |`);
    if (operation.operationId) lines.push(`| Operation ID | \`${operation.operationId}\` |`);
    lines.push('');

    // 路径参数
    const pathParams = operation.parameters?.filter((p) => p.in === 'path');
    if (pathParams && pathParams.length > 0) {
      lines.push('#### 路径参数');
      lines.push('');
      lines.push('| 参数 | 类型 | 必填 | 说明 |');
      lines.push('|------|------|------|------|');
      for (const p of pathParams) {
        const type = schemaToTypeString(p.schema, spec);
        lines.push(`| ${p.name} | ${type} | ${p.required ? '是' : '否'} | ${p.description || '-'} |`);
      }
      lines.push('');
    }

    // 查询参数
    const queryParams = operation.parameters?.filter((p) => p.in === 'query');
    if (queryParams && queryParams.length > 0) {
      lines.push('#### 查询参数');
      lines.push('');
      lines.push('| 参数 | 类型 | 必填 | 默认值 | 说明 |');
      lines.push('|------|------|------|--------|------|');
      for (const p of queryParams) {
        const type = schemaToTypeString(p.schema, spec);
        const defaultVal = p.schema?.example !== undefined ? String(p.schema.example) : '-';
        lines.push(`| ${p.name} | ${type} | ${p.required ? '是' : '否'} | ${defaultVal} | ${p.description || '-'} |`);
      }
      lines.push('');
    }

    // 请求体
    if (operation.requestBody) {
      lines.push('#### 请求体');
      lines.push('');
      lines.push(`Content-Type: \`application/json\``);
      lines.push('');

      const bodySchema = operation.requestBody.content?.['application/json']?.schema;
      const propsTable = generatePropertiesTable(bodySchema, spec);
      if (propsTable) {
        lines.push(propsTable);
        lines.push('');
      }
    }

    // 请求示例
    if (operation.requestBody) {
      const bodySchema = operation.requestBody.content?.['application/json']?.schema;
      if (bodySchema) {
        lines.push('#### 请求示例');
        lines.push('');
        lines.push('```json');
        lines.push(JSON.stringify(generateBodyExample(bodySchema), null, 2));
        lines.push('```');
        lines.push('');
      }
    }

    // 响应
    if (operation.responses) {
      lines.push('#### 响应');
      lines.push('');

      for (const [statusCode, resp] of Object.entries(operation.responses)) {
        const statusIcon = Number(statusCode) < 300 ? '✅' : '❌';
        lines.push(`**${statusIcon} ${statusCode}** — ${resp.description}`);

        if (resp.content?.['application/json']?.example) {
          lines.push('');
          lines.push('```json');
          lines.push(JSON.stringify(resp.content['application/json'].example, null, 2));
          lines.push('```');
        } else if (resp.content?.['application/json']?.schema) {
          const respSchema = resp.content['application/json'].schema;
          const propsTable = generatePropertiesTable(respSchema, spec);
          if (propsTable) {
            lines.push('');
            lines.push(propsTable);
          }
        }

        lines.push('');
      }
    }

    // curl 示例
    lines.push('#### cURL 示例');
    lines.push('');
    lines.push(generateCurlExample(method, path, operation));
    lines.push('');

    // 分隔线
    lines.push('---');
    lines.push('');
  }

  // 数据模型
  const relevantSchemas = getRelevantSchemas(endpoints, spec);
  if (relevantSchemas.length > 0) {
    lines.push('## 数据模型');
    lines.push('');

    for (const schemaName of relevantSchemas) {
      const schema = spec.components?.schemas?.[schemaName];
      if (!schema) continue;

      lines.push(`### ${schemaName}`);
      lines.push('');

      const propsTable = generatePropertiesTable(schema, spec);
      if (propsTable) {
        lines.push(propsTable);
        lines.push('');
      }

      // TypeScript interface
      lines.push('<details>');
      lines.push('<summary>TypeScript 接口定义</summary>');
      lines.push('');
      lines.push('```typescript');
      lines.push(schemaToTsInterface(schemaName, schema, spec));
      lines.push('```');
      lines.push('');
      lines.push('</details>');
      lines.push('');
    }
  }

  return lines.join('\n');
}

/** 从 schema 生成 TypeScript interface */
function schemaToTsInterface(name: string, schema: SchemaObject, spec: OpenApiSpec): string {
  const lines: string[] = [];
  lines.push(`interface ${name} {`);

  if (schema.properties) {
    const requiredFields = schema.required || [];

    for (const [propName, prop] of Object.entries(schema.properties)) {
      const optional = !requiredFields.includes(propName) ? '?' : '';
      const tsType = schemaToTsType(prop, spec);
      const desc = prop.description ? `  // ${prop.description}` : '';
      lines.push(`  ${propName}${optional}: ${tsType};${desc}`);
    }
  }

  lines.push('}');
  return lines.join('\n');
}

function schemaToTsType(schema: SchemaObject | undefined, spec: OpenApiSpec): string {
  if (!schema) return 'any';

  if (schema.$ref) {
    return resolveRefName(schema.$ref);
  }

  switch (schema.type) {
    case 'string':
      return 'string';
    case 'integer':
    case 'number':
      return 'number';
    case 'boolean':
      return 'boolean';
    case 'array':
      return `${schemaToTsType(schema.items, spec)}[]`;
    case 'object':
      if (schema.properties) {
        const props = Object.entries(schema.properties)
          .map(([k, v]) => `${k}: ${schemaToTsType(v, spec)}`)
          .join('; ');
        return `{ ${props} }`;
      }
      return 'object';
    default:
      return schema.enum ? schema.enum.map((v) => `'${v}'`).join(' | ') : 'any';
  }
}

/** 生成索引 README */
function generateReadme(groups: Map<string, any>, spec: OpenApiSpec): string {
  const lines: string[] = [];

  lines.push('# KK-Server API 接口文档');
  lines.push('');
  lines.push(`> ${spec.info.description || ''}`);
  lines.push(`> 版本: ${spec.info.version}`);
  lines.push(`> Base URL: ${BASE_URL}`);
  lines.push('');
  lines.push('## 模块目录');
  lines.push('');
  lines.push('| 模块 | 文件 | 接口数 |');
  lines.push('|------|------|--------|');
  for (const [tag, endpoints] of groups) {
    const tagName = tag.split(' - ')[0].toLowerCase().replace(/\s+/g, '-');
    const fileName = `${tagName}.md`;
    lines.push(`| ${tag} | [${fileName}](${fileName}) | ${endpoints.length} |`);
  }
  lines.push('');

  lines.push('## 快速开始');
  lines.push('');
  lines.push('### 认证');
  lines.push('');
  lines.push('1. 调用 `POST /auth/login` 获取 JWT Token');
  lines.push('2. 在需要认证的请求中加上请求头：`Authorization: Bearer <token>`');
  lines.push('');
  lines.push('### 基础信息');
  lines.push('');
  lines.push(`- **Base URL**: \`${BASE_URL}\``);
  lines.push('- **请求体格式**: `application/json`');
  lines.push('- **Token 有效期**: 7 天');
  lines.push('');

  lines.push('### 全局错误格式');
  lines.push('');
  lines.push('```json');
  lines.push(JSON.stringify({ statusCode: 400, message: '错误描述', path: '/path', timestamp: '2026-06-24T10:00:00.000Z' }, null, 2));
  lines.push('```');
  lines.push('');

  lines.push('### HTTP 状态码');
  lines.push('');
  lines.push('| 状态码 | 含义 |');
  lines.push('|--------|------|');
  lines.push('| 200 | 成功 |');
  lines.push('| 201 | 创建成功 |');
  lines.push('| 204 | 删除成功 |');
  lines.push('| 400 | 请求参数错误 |');
  lines.push('| 401 | 未认证（Token 缺失或无效）|');
  lines.push('| 403 | 无权访问（非资源所有者）|');
  lines.push('| 404 | 资源不存在 |');
  lines.push('| 409 | 资源冲突 |');
  lines.push('| 429 | 请求频率超限 |');
  lines.push('| 500 | 服务器内部错误 |');
  lines.push('');

  lines.push('---');
  lines.push('');
  lines.push('> 此文档由 `npm run docs:api` 自动生成，请勿手动修改。');
  lines.push('> 在线 Swagger UI: ' + `${BASE_URL}/api-docs`);
  lines.push('');

  return lines.join('\n');
}

// ========== 主流程 ==========

async function main() {
  console.log(`🔄 从 ${BASE_URL}${SWAGGER_JSON_PATH} 获取 OpenAPI 文档...`);

  let spec: OpenApiSpec;

  try {
    const response = await fetch(`${BASE_URL}${SWAGGER_JSON_PATH}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    spec = (await response.json()) as OpenApiSpec;
    console.log(`✅ 获取成功 (OpenAPI ${spec.openapi})`);
  } catch (error) {
    console.error(`❌ 无法获取 API 文档: ${error instanceof Error ? error.message : error}`);
    console.error('');
    console.error('请确保开发服务器正在运行：');
    console.error('  npm run start:dev');
    console.error('');
    console.error('或指定自定义地址：');
    console.error('  API_URL=http://your-server:3000 npm run docs:api');
    process.exit(1);
  }

  // 按 tag 分组
  const groups = groupByTag(spec);
  console.log(`📋 发现 ${groups.size} 个模块标签:`);
  for (const [tag, endpoints] of groups) {
    console.log(`   - ${tag} (${endpoints.length} 个接口)`);
  }

  // 确保输出目录存在
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // 生成各模块 MD 文件
  for (const [tag, endpoints] of groups) {
    const tagName = tag.split(' - ')[0].toLowerCase().replace(/\s+/g, '-');
    const fileName = `${tagName}.md`;
    const filePath = path.join(OUTPUT_DIR, fileName);

    const mdContent = generateModuleMd(tag, endpoints, spec);
    fs.writeFileSync(filePath, mdContent, 'utf-8');
    console.log(`  📄 ${fileName} (${tag})`);
  }

  // 生成索引 README
  const readmePath = path.join(OUTPUT_DIR, 'README.md');
  const readmeContent = generateReadme(groups, spec);
  fs.writeFileSync(readmePath, readmeContent, 'utf-8');
  console.log(`  📄 README.md (索引)`);

  console.log('');
  console.log(`🎉 文档生成完成！输出目录: ${OUTPUT_DIR}`);
  console.log('');
  console.log('提示：');
  console.log(`  - Swagger UI: ${BASE_URL}/api-docs`);
  console.log(`  - 生成的文件数: ${groups.size + 1}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
