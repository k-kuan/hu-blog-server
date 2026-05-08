import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { BlogService } from './blog.service';
import { Blog } from './blog.entity';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';

@Controller('blogs')
export class BlogController {
  constructor(private blogService: BlogService) {}

  @Get()
  async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.blogService.findAll(page, limit);
  }

  @Get(':id')
  async findOne(@Param('id') id: number): Promise<Blog> {
    return this.blogService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() blog: Partial<Blog>, @Request() req) {
    return this.blogService.create(blog, req.user);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: number, @Body() blog: Partial<Blog>, @Request() req) {
    return this.blogService.update(id, blog, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async delete(@Param('id') id: number, @Request() req) {
    return this.blogService.delete(id, req.user.id);
  }
}
