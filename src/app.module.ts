import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './modules/user/user.module';
import { BlogModule } from './modules/blog/blog.module';
import { AuthModule } from './auth/auth.module';
import { AiChatModule } from './modules/ai-chat/ai-chat.module';
import { WechatModule } from './modules/wechat/wechat.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '123456',
      database: process.env.DB_NAME || 'hu_blog',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false,
      charset: 'utf8mb4',
    }),
    UserModule,
    BlogModule,
    AuthModule,
    AiChatModule,
    WechatModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
