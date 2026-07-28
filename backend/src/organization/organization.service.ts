import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateBranchDto } from './dto';
@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}
  async profile(organizationId: string) {
    const organization = await this.prisma.organization.findUnique({ where: { id: organizationId }, include: { branches: { orderBy: { name: 'asc' } }, _count: { select: { users: true } } } });
    if (!organization) throw new NotFoundException('Organization not found');
    return organization;
  }
  async createBranch(organizationId: string, dto: CreateBranchDto) {
    const existing = await this.prisma.branch.findUnique({ where: { organizationId_code: { organizationId, code: dto.code } } });
    if (existing) throw new ConflictException('Branch code is already in use');
    const count = await this.prisma.branch.count({ where: { organizationId } });
    return this.prisma.branch.create({ data: { organizationId, name: dto.name, code: dto.code, isDefault: count === 0 } });
  }
}
