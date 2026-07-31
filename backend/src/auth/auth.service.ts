import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma.service';
import { LoginDto, RegisterDto } from './dto';

type UserWithRelations = {
  id: string;
  organizationId: string;
  email: string;
  firstName: string;
  lastName: string;
  passwordHash: string;
  status: string;
  organization: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  };
  roles: Array<{ role: { code: string } }>;
};

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}
  async register(dto: RegisterDto, res: Response) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (exists) throw new ConflictException('Email is already registered');
    const organization = await this.prisma.organization.findUnique({ where: { slug: dto.organizationSlug } });
    if (organization) throw new ConflictException('Organization slug is already in use');
    const owner = await this.prisma.role.upsert({ where: { code: 'OWNER' }, create: { code: 'OWNER', name: 'Owner' }, update: {} });
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase(),
        firstName: dto.firstName,
        lastName: dto.lastName,
        passwordHash: await argon2.hash(dto.password),
        organization: {
          create: {
            name: dto.organizationName,
            slug: dto.organizationSlug.toLowerCase(),
            branches: { create: { name: 'Main Branch', code: `${dto.organizationSlug.toUpperCase()}-MAIN` } },
          },
        },
        roles: { create: { roleId: owner.id } },
      },
      include: { organization: true, roles: { include: { role: true } } },
    });
    return this.issueTokens(user, res);
  }
  async login(dto: LoginDto, res: Response) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() }, include: { organization: true, roles: { include: { role: true } } } });
    if (!user || !(await argon2.verify(user.passwordHash, dto.password))) throw new UnauthorizedException('Invalid email or password');
    if (user.status !== 'ACTIVE' || !user.organization.isActive) throw new UnauthorizedException('Account is not active');
    return this.issueTokens(user, res);
  }
  async refresh(refreshToken: string, res: Response) {
    try {
      const payload = await this.jwt.verifyAsync(refreshToken, { secret: process.env.JWT_REFRESH_SECRET });
      const session = await this.prisma.refreshSession.findUnique({ where: { userId: payload.sub }, include: { user: { include: { organization: true, roles: { include: { role: true } } } } } });
      if (!session || session.expiresAt < new Date() || !(await argon2.verify(session.tokenHash, refreshToken))) throw new Error();
      return this.issueTokens(session.user, res);
    } catch { throw new UnauthorizedException('Invalid refresh token'); }
  }
  private async issueTokens(user: UserWithRelations, res: Response) {
    const roles = user.roles.map((item) => item.role.code);
    const base = { sub: user.id, organizationId: user.organizationId, email: user.email, roles };
    const accessToken = await this.jwt.signAsync(base, { secret: process.env.JWT_ACCESS_SECRET, expiresIn: '15m' });
    const refreshToken = await this.jwt.signAsync(base, { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '7d' });
    await this.prisma.refreshSession.upsert({ where: { userId: user.id }, create: { userId: user.id, tokenHash: await argon2.hash(refreshToken), expiresAt: new Date(Date.now() + 7 * 864e5) }, update: { tokenHash: await argon2.hash(refreshToken), expiresAt: new Date(Date.now() + 7 * 864e5) } });

    res.cookie('access_token', accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });
    res.cookie('refresh_token', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/api/auth/refresh' });

    return { user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, organization: { id: user.organization.id, name: user.organization.name, slug: user.organization.slug }, roles } };
  }
}
