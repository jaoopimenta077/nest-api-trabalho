import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  private assertValidPostId(id: number) {
    if (!Number.isInteger(id) || id < 1) {
      throw new BadRequestException(
        'O id do post deve ser um inteiro maior que 0',
      );
    }
  }

  private getPostSelect() {
    return {
      select: {
        id: true,
        title: true,
        content: true,
        published: true,
        authorId: true,
        author: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    } as const;
  }

  async create(createPostDto: CreatePostDto) {
    const { authorId, ...rest } = createPostDto;

    if (authorId !== undefined) {
      const user = await this.prisma.user.findUnique({
        where: { id: authorId },
      });

      if (!user) {
        throw new NotFoundException(
          'Usuário autor informado não foi encontrado',
        );
      }
    }

    return this.prisma.post.create({
      data: {
        ...rest,
        ...(authorId !== undefined ? { authorId } : {}),
      },
      ...this.getPostSelect(),
    });
  }

  async findAll() {
    return this.prisma.post.findMany({
      ...this.getPostSelect(),
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    this.assertValidPostId(id);

    const post = await this.prisma.post.findUnique({
      where: { id },
      ...this.getPostSelect(),
    });

    if (!post) {
      throw new NotFoundException('Post não encontrado');
    }

    return post;
  }

  async update(id: number, updatePostDto: UpdatePostDto) {
    this.assertValidPostId(id);

    const { authorId, ...rest } = updatePostDto;

    const existing = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Post não encontrado');
    }

    if (authorId !== undefined) {
      const user = await this.prisma.user.findUnique({
        where: { id: authorId },
      });

      if (!user) {
        throw new NotFoundException(
          'Usuário autor informado não foi encontrado',
        );
      }
    }

    return this.prisma.post.update({
      where: { id },
      data: {
        ...rest,
        ...(authorId !== undefined ? { authorId } : {}),
      },
      ...this.getPostSelect(),
    });
  }

  async remove(id: number) {
    this.assertValidPostId(id);

    const existing = await this.prisma.post.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException('Post não encontrado');
    }

    await this.prisma.post.delete({ where: { id } });

    return { deletado: true, id };
  }
}
