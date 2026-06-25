import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../../common/decorators/current-user.decorator';
import { CreateBlogDto, UpdateBlogDto } from './dto/blog.dto';

@ApiTags('Blog - 博客')
@Controller('blogs')
export class BlogController {
  constructor(private blogService: BlogService) {}

  /** 分页获取文章列表，按更新时间倒序 */
  @Get()
  @ApiOperation({ summary: '获取文章列表' })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.blogService.findAll(page, limit);
  }

  /** 获取单篇文章详情 */
  @Get(':id')
  @ApiOperation({ summary: '获取文章详情' })
  async findOne(@Param('id') id: number) {
    return this.blogService.findOne(id);
  }

  /** 创建文章，作者自动设为当前登录用户 */
  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: '创建文章' })
  async create(
    @Body() createBlogDto: CreateBlogDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.blogService.create(createBlogDto, user);
  }

  /** 更新文章，只能修改自己的文章 */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: '更新文章' })
  async update(
    @Param('id') id: number,
    @Body() updateBlogDto: UpdateBlogDto,
    @CurrentUser('sub') userId: number,
  ) {
    return this.blogService.update(id, updateBlogDto, userId);
  }

  /** 删除文章，只能删除自己的文章 */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: '删除文章' })
  async delete(
    @Param('id') id: number,
    @CurrentUser('sub') userId: number,
  ) {
    return this.blogService.delete(id, userId);
  }
}
