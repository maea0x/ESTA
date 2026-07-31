import { ConflictException, Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma.service';
import { CreateUserDto, RoleCode } from './dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    const users = await this.prisma.user.findMany({
      where: { organizationId },
      include: { roles: { include: { role: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user: any) => ({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      createdAt: user.createdAt,
      roles: user.roles.map((item: any) => item.role.code),
    }));
  }

  async create(organizationId: string, dto: CreateUserDto) {
    const email = dto.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email is already registered');

    const role = await this.prisma.role.upsert({
      where: { code: dto.role },
      create: { code: dto.role, name: this.roleName(dto.role) },
      update: {},
    });

    const user = await this.prisma.user.create({
      data: {
        organizationId,
        email,
        firstName: dto.firstName,
        lastName: dto.lastName,
        passwordHash: await argon2.hash(dto.temporaryPassword),
        roles: { create: { roleId: role.id } },
      },
      include: { roles: { include: { role: true } } },
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      roles: user.roles.map((item: any) => item.role.code),
    };
  }

  private roleName(role: RoleCode) {
    return role.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }
}
