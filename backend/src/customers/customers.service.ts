import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma.service';
import { CreateCustomerDto, ListCustomersQuery, UpdateCustomerDto } from './dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string, query: ListCustomersQuery) {
    const page = Math.max(1, Number(query.page ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit ?? 10) || 10));
    const search = query.search?.trim();

    const where: Prisma.CustomerWhereInput = {
      organizationId,
      ...(search
        ? {
            OR: [
              { firstName: { contains: search } },
              { lastName: { contains: search } },
              { email: { contains: search } },
            ],
          }
        : {}),
    };

    const [total, data] = await this.prisma.$transaction([
      this.prisma.customer.count({ where }),
      this.prisma.customer.findMany({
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
    const customer = await this.prisma.customer.findFirst({
      where: { id, organizationId },
    });
    if (!customer) throw new NotFoundException('Customer not found');
    return customer;
  }

  async create(organizationId: string, dto: CreateCustomerDto) {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.customer.findUnique({
      where: { organizationId_email: { organizationId, email } },
    });
    if (existing) throw new ConflictException('A customer with this email already exists');

    return this.prisma.customer.create({
      data: {
        organizationId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email,
        phone: dto.phone,
      },
    });
  }

  async update(organizationId: string, id: string, dto: UpdateCustomerDto) {
    const customer = await this.getById(organizationId, id);

    const email = dto.email?.toLowerCase();
    if (email && email !== customer.email) {
      const existing = await this.prisma.customer.findUnique({
        where: { organizationId_email: { organizationId, email } },
      });
      if (existing) throw new ConflictException('A customer with this email already exists');
    }

    return this.prisma.customer.update({
      where: { id },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email,
        phone: dto.phone,
      },
    });
  }

  async remove(organizationId: string, id: string) {
    await this.getById(organizationId, id);
    await this.prisma.customer.delete({ where: { id } });
  }
}

