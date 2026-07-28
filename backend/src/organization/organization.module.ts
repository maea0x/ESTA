import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaService } from '../prisma.service';
import { OrganizationController } from './organization.controller';
import { OrganizationService } from './organization.service';
@Module({ imports: [AuthModule], controllers: [OrganizationController], providers: [OrganizationService, PrismaService] })
export class OrganizationModule {}
