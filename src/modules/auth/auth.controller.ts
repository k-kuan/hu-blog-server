import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';

/** Auth - 认证 */
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /** 用户注册，用户名和邮箱不可重复 */
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  /** 用户登录，返回 JWT Token */
  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
