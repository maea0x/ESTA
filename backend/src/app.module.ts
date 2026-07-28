import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health.controller';
import { PrismaService } from './prisma.service';
import { UsersModule } from './users/users.module';
import { OrganizationModule } from './organization/organization.module';

@Module({ imports: [ConfigModule.forRoot({ isGlobal: true }), AuthModule, UsersModule, OrganizationModule], controllers: [HealthController], providers: [PrismaService] })
export class AppModule {}
