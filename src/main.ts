import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, Logger, ClassSerializerInterceptor } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { WsAdapter } from '@nestjs/platform-ws';
import * as fs from 'fs';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  // SSL 配置（需要在工厂外部读取，因为在 AppModule 初始化前 ConfigService 不可用）
  const sslEnabled = process.env.SSL_ENABLED === 'true';
  let httpsOptions: { key: Buffer; cert: Buffer; ca?: Buffer } | undefined;

  if (sslEnabled) {
    const sslKeyPath = process.env.SSL_KEY_PATH || '';
    const sslCertPath = process.env.SSL_CERT_PATH || '';
    const sslCaPath = process.env.SSL_CA_PATH || '';

    if (!sslKeyPath || !sslCertPath) {
      Logger.error('SSL_ENABLED=true 但 SSL_KEY_PATH 或 SSL_CERT_PATH 未设置', '', 'Bootstrap');
      process.exit(1);
    }

    httpsOptions = {
      key: fs.readFileSync(sslKeyPath),
      cert: fs.readFileSync(sslCertPath),
    };

    if (sslCaPath) {
      httpsOptions.ca = fs.readFileSync(sslCaPath);
    }

    Logger.log('HTTPS/WSS 已启用', 'Bootstrap');
  }

  const app = await NestFactory.create(AppModule, { httpsOptions });
  const logger = new Logger('Bootstrap');

  // 使用 WebSocket (ws) 适配器 — 支持 STOMP 协议
  app.useWebSocketAdapter(new WsAdapter(app));

  // 全局 API 前缀
  app.setGlobalPrefix('');

  // Helmet 安全头
  app.use(helmet());

  // 全局验证管道
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // 全局序列化拦截器（自动处理 @Exclude() 等装饰器）
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // CORS 配置
  app.enableCors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:8090', 'http://localhost:3000', 'http://localhost:3100'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  });

  // Swagger API 文档
  const swaggerConfig = new DocumentBuilder()
    .setTitle('KK-Server API')
    .setDescription('博客系统后端接口文档')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: '输入 JWT Token',
      },
      'JWT-auth',
    )
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const configService = app.get(ConfigService);
  const port = configService.get('app.port') || process.env.PORT || 3000;
  const protocol = sslEnabled ? 'https' : 'http';
  const wsProtocol = sslEnabled ? 'wss' : 'ws';
  const stompEndpoint = configService.get('stomp.endpoint') || '/ws';

  await app.listen(port, '0.0.0.0');
  logger.log(`服务器运行在 ${protocol}://localhost:${port}`);
  logger.log(`Swagger 文档: ${protocol}://localhost:${port}/api-docs`);
  logger.log(`STOMP WebSocket: ${wsProtocol}://localhost:${port}${stompEndpoint}`);
  logger.log(`SSL/TLS: ${sslEnabled ? '已启用' : '已禁用'}`);
}

bootstrap();
