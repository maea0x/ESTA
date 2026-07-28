import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { CreateUserDto } from './dto';
import { UsersService } from './users.service';
@ApiTags('Users') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get() list(@Req() request: { user: { organizationId: string } }) { return this.users.list(request.user.organizationId); }
  @Post() @Roles('OWNER', 'ADMIN') create(@Req() request: { user: { organizationId: string } }, @Body() dto: CreateUserDto) { return this.users.create(request.user.organizationId, dto); }
}
