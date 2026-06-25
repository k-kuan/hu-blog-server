import { Exclude } from 'class-transformer';
import { IsString, IsEmail, IsOptional, MinLength, MaxLength } from 'class-validator';

export class UserResponseDto {
  /** 用户ID */
  id: number;

  /** 用户名 */
  username: string;

  /** 邮箱 */
  email: string;

  /** 创建时间 */
  createdAt: Date;

  /** 更新时间 */
  updatedAt: Date;

  @Exclude()
  password: string;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}

export class UpdateUserDto {
  /** 用户名，3-20个字符 */
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username?: string;

  /** 邮箱地址 */
  @IsOptional()
  @IsEmail()
  email?: string;
}
