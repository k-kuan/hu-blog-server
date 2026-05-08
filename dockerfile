# 用 ARG 让版本可配置（方便未来升级）
ARG NODE_VERSION=20

# ==================== 阶段1：基础依赖层 ====================
# 作用：提取公共依赖配置，供后续阶段复用
FROM node:${NODE_VERSION}-alpine AS deps

# WORKDIR：设置容器内的工作目录，后续命令都在这个目录下执行
# 如果目录不存在，会自动创建
WORKDIR /app

# COPY：从宿主机复制文件到容器内
# --chown=node:node 表示将文件所有者设置为 node 用户（非 root，更安全）
# 第一个 ./package*.json 是宿主机路径（* 通配符匹配 package.json 和 package-lock.json）
# 第二个 ./ 是容器内目标路径（即 /app/）
COPY --chown=node:node ./package*.json ./

# RUN：在容器内执行命令（在镜像构建时运行，不是容器运行时）
# npm ci 比 npm install 更快更严格，要求必须有 package-lock.json
# 这会安装所有依赖（包括 devDependencies）
RUN npm ci


# ==================== 阶段2：构建层 ====================
# 作用：编译 TypeScript 代码，生成 dist 目录
FROM node:${NODE_VERSION}-alpine AS builder

WORKDIR /app

# --from=deps 表示从名为 deps 的阶段复制文件
# 这样可以直接复用阶段1已安装的 node_modules，不用重复安装
COPY --chown=node:node --from=deps /app/node_modules ./node_modules

# 复制所有源代码到容器内
# 注意：这里复制的是整个项目，包括 src、tsconfig.json 等
COPY --chown=node:node . .

# 运行构建命令，生成 dist 目录
# 这会在 /app/dist 下生成编译后的 JavaScript 文件
RUN npm run build


# ==================== 阶段3：生产依赖层 ====================
# 作用：只安装生产环境需要的依赖，减小镜像体积
FROM node:${NODE_VERSION}-alpine AS prod-deps

WORKDIR /app

# 复制 package 文件
COPY --chown=node:node ./package*.json ./

# npm ci --only=production 只会安装 dependencies，不安装 devDependencies
# 例如：express、@nestjs/core、typeorm 会被安装
# 但 typescript、@nestjs/cli、jest 等开发工具不会被安装
RUN npm ci --only=production


# ==================== 阶段4：运行层（最终镜像） ====================
# 作用：生成最终可运行的镜像，只包含运行必需的文件
FROM node:${NODE_VERSION}-alpine

# 设置环境变量 NODE_ENV=production
# 很多框架（包括 NestJS）会根据这个环境变量优化行为
ENV NODE_ENV=production

# 创建 nodejs 用户组和用户（非 root 运行，提升安全性）
# node 用户是 node:alpine 镜像自带的，这里只是确认使用
USER node

# 创建应用目录并设置所有者
WORKDIR /app

# 从生产依赖层复制 node_modules（只包含生产依赖）
# 这是镜像体积小的关键：开发依赖（约 200-500MB）不会被带进来
COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules

# 从构建层复制编译后的产物（dist 目录）
COPY --chown=node:node --from=builder /app/dist ./dist

# 如果项目中有配置文件（如 ormconfig.json），也需要复制
# 但注意不要复制 .env 等敏感文件
COPY --chown=node:node --from=builder /app/package*.json ./

# 暴露容器内应用运行的端口
# 这只是文档说明，实际端口映射需要在 docker run -p 或 compose 中配置
EXPOSE 3000

# CMD：容器启动时执行的命令（运行时执行，不是构建时）
# 使用 node 直接运行编译后的 main.js，不需要 npm start
# 以 node 用户身份运行，非 root，更安全
CMD ["node", "dist/src/main"]
