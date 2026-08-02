import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health.controller';
import { PrismaService } from './prisma.service';
import { UsersModule } from './users/users.module';
import { OrganizationModule } from './organization/organization.module';
import { CustomersModule } from './customers/customers.module';
import { ProductsModule } from './products/products.module';
import { OllamaController } from './ollama.controller';
import { OllamaService } from './ollama.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    UsersModule,
    OrganizationModule,
    CustomersModule,
    ProductsModule,
  ],
  controllers: [HealthController, OllamaController],
  providers: [PrismaService, OllamaService],
})
export class AppModule {}
