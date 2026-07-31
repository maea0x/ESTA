import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { CreateCustomerDto, ListCustomersQuery, UpdateCustomerDto } from './dto';
import { CustomersService } from './customers.service';

@ApiTags('Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  @Roles('OWNER', 'ADMIN', 'MANAGER', 'SALES')
  list(@Req() request: { user: { organizationId: string } }, @Query() query: ListCustomersQuery) {
    return this.customers.list(request.user.organizationId, query);
  }

  @Get(':id')
  @Roles('OWNER', 'ADMIN', 'MANAGER', 'SALES')
  getById(@Req() request: { user: { organizationId: string } }, @Param('id') id: string) {
    return this.customers.getById(request.user.organizationId, id);
  }

  @Post()
  @Roles('OWNER', 'ADMIN', 'SALES')
  create(@Req() request: { user: { organizationId: string } }, @Body() dto: CreateCustomerDto) {
    return this.customers.create(request.user.organizationId, dto);
  }

  @Patch(':id')
  @Roles('OWNER', 'ADMIN', 'SALES')
  update(@Req() request: { user: { organizationId: string } }, @Param('id') id: string, @Body() dto: UpdateCustomerDto) {
    return this.customers.update(request.user.organizationId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('OWNER', 'ADMIN')
  remove(@Req() request: { user: { organizationId: string } }, @Param('id') id: string) {
    return this.customers.remove(request.user.organizationId, id);
  }
}

