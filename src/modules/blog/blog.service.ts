import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blog } from './blog.entity';
import { CreateBlogDto, UpdateBlogDto } from './dto/blog.dto';

@Injectable()
export class BlogService {
  private readonly logger = new Logger(BlogService.name);

  constructor(
    @InjectRepository(Blog)
    private blogsRepository: Repository<Blog>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<{ total: number; data: Blog[]; page: number; limit: number }> {
    const skip = (page - 1) * limit;
    const [data, total] = await this.blogsRepository.findAndCount({
      order: { updatedAt: 'DESC' },
      skip,
      take: limit,
      relations: ['author'],
    });
    return { total, data, page, limit };
  }

  async findOne(id: number): Promise<Blog> {
    const blog = await this.blogsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!blog) {
      throw new NotFoundException('文章不存在');
    }

    return blog;
  }

  async create(blog: CreateBlogDto, author: { sub: number; username: string }): Promise<Blog> {
    const newBlog = this.blogsRepository.create({
      ...blog,
      author: { id: author.sub },
    });

    this.logger.log(`用户 ${author.username} 创建文章`);
    return this.blogsRepository.save(newBlog);
  }

  async update(id: number, blog: UpdateBlogDto, authorId: number): Promise<Blog> {
    const existing = await this.blogsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!existing) {
      throw new NotFoundException('文章不存在');
    }

    if (existing.author.id !== authorId) {
      throw new ForbiddenException('只能修改自己的文章');
    }

    await this.blogsRepository.update(id, blog);

    const updated = await this.blogsRepository.findOne({
      where: { id },
      relations: ['author'],
    });
    if (!updated) {
      throw new NotFoundException('文章不存在');
    }
    return updated;
  }

  async delete(id: number, authorId: number): Promise<{ success: boolean; message: string }> {
    const existing = await this.blogsRepository.findOne({
      where: { id },
      relations: ['author'],
    });

    if (!existing) {
      throw new NotFoundException('文章不存在');
    }

    if (existing.author.id !== authorId) {
      throw new ForbiddenException('只能删除自己的文章');
    }

    await this.blogsRepository.delete(id);
    this.logger.log(`用户 ${authorId} 删除文章 ${id}`);
    return { success: true, message: '删除成功' };
  }
}
