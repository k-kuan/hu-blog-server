import { Exclude } from 'class-transformer';
import { IsString, IsEmail, IsOptional, MinLength, MaxLength } from 'class-validator';

export class UserResponseDto {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;

  @Exclude()
  password: string;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  username?: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
