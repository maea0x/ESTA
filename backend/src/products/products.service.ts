import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateProductDto, ListProductsQuery, UpdateProductDto } from './dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string, query: ListProductsQuery) {
    const page = Math.max(1, Number(query.page ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit ?? 10) || 10));
    const search = query.search?.trim();

    const where: Prisma.ProductWhereInput = {
      organizationId,
      ...(search
        ? {
            OR: [
              { name: { contains: search } },
              { sku: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    };

    const [total, data] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      data,
      pagination: { total, page, limit },
    };
  }

  async getById(organizationId: string, id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, organizationId },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async create(organizationId: string, dto: CreateProductDto) {
    const sku = dto.sku.trim().toUpperCase();
    const existing = await this.prisma.product.findUnique({
      where: { organizationId_sku: { organizationId, sku } },
    });
    if (existing) throw new ConflictException('A product with this SKU already exists');

    return this.prisma.product.create({
      data: {
        organizationId,
        name: dto.name,
        sku,
        description: dto.description,
        price: dto.price ?? 0,
        cost: dto.cost ?? 0,
        quantity: dto.quantity ?? 0,
        unit: dto.unit ?? 'piece',
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(organizationId: string, id: string, dto: UpdateProductDto) {
    const product = await this.getById(organizationId, id);

    const sku = dto.sku?.trim().toUpperCase();
    if (sku && sku !== product.sku) {
      const existing = await this.prisma.product.findUnique({
        where: { organizationId_sku: { organizationId, sku } },
      });
      if (existing) throw new ConflictException('A product with this SKU already exists');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        name: dto.name,
        sku,
        description: dto.description,
        price: dto.price,
        cost: dto.cost,
        quantity: dto.quantity,
        unit: dto.unit,
        isActive: dto.isActive,
      },
    });
  }

  async remove(organizationId: string, id: string) {
    await this.getById(organizationId, id);
    await this.prisma.product.delete({ where: { id } });
  }
}

