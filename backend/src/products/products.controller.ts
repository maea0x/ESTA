import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { CreateProductDto, ListProductsQuery, UpdateProductDto } from './dto';
import { ProductsService } from './products.service';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  @Roles('OWNER', 'ADMIN', 'MANAGER', 'SALES', 'INVENTORY_VIEWER')
  list(@Req() request: { user: { organizationId: string } }, @Query() query: ListProductsQuery) {
    return this.products.list(request.user.organizationId, query);
  }

  @Get(':id')
  @Roles('OWNER', 'ADMIN', 'MANAGER', 'SALES', 'INVENTORY_VIEWER')
  getById(@Req() request: { user: { organizationId: string } }, @Param('id') id: string) {
    return this.products.getById(request.user.organizationId, id);
  }

  @Post()
  @Roles('OWNER', 'ADMIN', 'MANAGER', 'INVENTORY_VIEWER')
  create(@Req() request: { user: { organizationId: string } }, @Body() dto: CreateProductDto) {
    return this.products.create(request.user.organizationId, dto);
  }

  @Patch(':id')
  @Roles('OWNER', 'ADMIN', 'MANAGER', 'INVENTORY_VIEWER')
  update(@Req() request: { user: { organizationId: string } }, @Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.products.update(request.user.organizationId, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles('OWNER', 'ADMIN')
  remove(@Req() request: { user: { organizationId: string } }, @Param('id') id: string) {
    return this.products.remove(request.user.organizationId, id);
  }
}

