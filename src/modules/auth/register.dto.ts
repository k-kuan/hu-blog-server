import { IsString, IsEmail, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  /** 用户名，3-20个字符 */
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username: string;

  /** 邮箱地址 */
  @IsEmail()
  email: string;

  /** 密码，6-20个字符 */
  @IsString()
  @MinLength(6)
  @MaxLength(20)
  password: string;
}
