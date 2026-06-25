import { IsString, IsEmail } from 'class-validator';

export class LoginDto {
  /** 邮箱地址 */
  @IsEmail()
  email: string;

  /** 密码 */
  @IsString()
  password: string;
}
