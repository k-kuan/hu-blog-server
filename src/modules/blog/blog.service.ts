import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blog } from './blog.entity';
import { User } from '../user/user.entity';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private blogsRepository: Repository<Blog>,
  ) {}

  async findAll(page: number = 1, limit: number = 10): Promise<{ total: number; data: Blog[] }> {
    // 根据 updatedAt 字段倒序排序
    const blogs = await this.blogsRepository.find({
      order: {
        updatedAt: 'DESC',
      },
    });
    return { total: blogs.length, data: blogs };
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

  async create(blog: Partial<Blog>, author: any): Promise<Blog> {
    const newBlog = this.blogsRepository.create({
      ...blog,
      author: { id: author.sub || author.id },
    });

    return this.blogsRepository.save(newBlog);
  }

  async update(id: number, blog: Partial<Blog>, authorId: number): Promise<Blog> {
    // 直接更新文章，不检查权限
    await this.blogsRepository.update(id, blog);

    return this.blogsRepository.findOne({
      where: { id },
      relations: ['author'],
    });
  }

  async delete(id: number, authorId: number): Promise<void> {
    // 直接删除文章，不检查权限
    await this.blogsRepository.delete(id);
  }
}
