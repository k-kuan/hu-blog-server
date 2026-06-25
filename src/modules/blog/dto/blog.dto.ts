import { IsString, IsNotEmpty, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateBlogDto {
  /** 文章标题，1-200个字符 */
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  /** 文章内容 */
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  content: string;
}

export class UpdateBlogDto {
  /** 文章标题，1-200个字符 */
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  /** 文章内容 */
  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;
}

export class BlogListQueryDto {
  /** 页码 */
  @IsOptional()
  page?: number = 1;

  /** 每页数量 */
  @IsOptional()
  limit?: number = 10;
}
