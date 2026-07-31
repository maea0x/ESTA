import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from '../auth/auth.module';
import { PrismaService } from '../prisma.service';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [AuthModule, JwtModule.register({})],
  controllers: [UsersController],
  providers: [UsersService, PrismaService],
})
export class UsersModule {}
