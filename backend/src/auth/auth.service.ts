import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma.service';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}
  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (exists) throw new ConflictException('Email is already registered');
    const organization = await this.prisma.organization.findUnique({ where: { slug: dto.organizationSlug } });
    if (organization) throw new ConflictException('Organization slug is already in use');
    const owner = await this.prisma.role.upsert({ where: { code: 'OWNER' }, create: { code: 'OWNER', name: 'Owner' }, update: {} });
    const user = await this.prisma.user.create({ data: { email: dto.email.toLowerCase(), firstName: dto.firstName, lastName: dto.lastName, passwordHash: await argon2.hash(dto.password), organization: { create: { name: dto.organizationName, slug: dto.organizationSlug, branches: { create: { name: 'Main Branch', code: 'MAIN' } } }, roles: { create: { roleId: owner.id } } }, include: { organization: true, roles: { include: { role: true } } } });
    return this.issueTokens(user);
  }
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() }, include: { organization: true, roles: { include: { role: true } } } });
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) throw new UnauthorizedException('Invalid email or password');
    if (user.status !== 'ACTIVE' || !user.organization.isActive) throw new UnauthorizedException('Account is not active');
    return this.issueTokens(user);
  }
  async refresh(refreshToken: string) {
    try {
      const payload = await this.jwt.verifyAsync(refreshToken, { secret: process.env.JWT_REFRESH_SECRET });
      const session = await this.prisma.refreshSession.findUnique({ where: { userId: payload.sub }, include: { user: { include: { organization: true, roles: { include: { role: true } } } } } });
      if (!session || session.expiresAt < new Date() || !(await argon2.verify(session.tokenHash, refreshToken))) throw new Error();
      return this.issueTokens(session.user);
    } catch { throw new UnauthorizedException('Invalid refresh token'); }
  }
  private async issueTokens(user: any) {
    const roles = user.roles.map((item: any) => item.role.code);
    const base = { sub: user.id, organizationId: user.organizationId, email: user.email, roles };
    const accessToken = await this.jwt.signAsync(base, { secret: process.env.JWT_ACCESS_SECRET, expiresIn: '15m' });
    const refreshToken = await this.jwt.signAsync(base, { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' });
    await this.prisma.refreshSession.upsert({ where: { userId: user.id }, create: { userId: user.id, tokenHash: await argon2.hash(refreshToken), expiresAt: new Date(Date.now() + 7 * 864e5) }, update: { tokenHash: await argon2.hash(refreshToken), expiresAt: new Date(Date.now() + 7 * 864e5) } });
    return { accessToken, refreshToken, user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, organization: { id: user.organization.id, name: user.organization.name, slug: user.organization.slug }, roles } };
  }
}
