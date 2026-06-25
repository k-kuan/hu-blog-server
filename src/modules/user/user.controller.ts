import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from './user.entity';
import { UpdateUserDto } from './dto/user.dto';

@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  /** 获取所有用户列表（含博客列表，不含密码） */
  @Get()
  async findAll() {
    return this.userService.findAll();
  }

  /** 获取指定用户信息 */
  @Get(':id')
  async findOne(@Param('id') id: number) {
    return this.userService.findOne(id);
  }

  /** 创建用户 */
  @Post()
  async create(@Body() user: Partial<User>) {
    return this.userService.create(user);
  }

  /** 更新用户信息，需要登录 */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  async update(@Param('id') id: number, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  /** 删除用户，需要登录 */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  async delete(@Param('id') id: number) {
    return this.userService.delete(id);
  }
}
