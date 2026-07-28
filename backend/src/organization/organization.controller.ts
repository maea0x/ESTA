import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles, RolesGuard } from '../auth/roles.guard';
import { CreateBranchDto } from './dto';
import { OrganizationService } from './organization.service';
@ApiTags('Organization') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Controller('organization')
export class OrganizationController {
  constructor(private readonly organization: OrganizationService) {}
  @Get('me') profile(@Req() request: { user: { organizationId: string } }) { return this.organization.profile(request.user.organizationId); }
  @Post('branches') @Roles('OWNER', 'ADMIN') createBranch(@Req() request: { user: { organizationId: string } }, @Body() dto: CreateBranchDto) { return this.organization.createBranch(request.user.organizationId, dto); }
}
