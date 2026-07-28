import { CanActivate, ExecutionContext, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
@Injectable()
export class RolesGuard implements CanActivate { constructor(private reflector: Reflector) {} canActivate(context: ExecutionContext) { const allowed = this.reflector.getAllAndOverride<string[]>('roles', [context.getHandler(), context.getClass()]); return !allowed || allowed.some(role => context.switchToHttp().getRequest().user?.roles?.includes(role)); } }
