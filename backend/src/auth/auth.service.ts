import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AuthenticatedUser } from './auth.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

const safeUserSelect = {
  id: true,
  displayName: true,
  email: true,
  role: true,
} as const;

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwt: JwtService,
  ) {}

  async register(input: RegisterDto) {
    const email = input.email.trim().toLocaleLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) throw new ConflictException('An account with this email already exists');

    const user = await this.prisma.user.create({
      data: {
        displayName: input.displayName.trim(),
        email,
        passwordHash: await hash(input.password, 12),
        role: 'MEMBER',
      },
      select: safeUserSelect,
    });
    return this.createSession(user);
  }

  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.trim().toLocaleLowerCase() },
    });
    const valid = user ? await compare(input.password, user.passwordHash) : false;
    if (!user || !valid) throw new UnauthorizedException('Email or password is incorrect');
    return this.createSession({
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      role: user.role,
    });
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: safeUserSelect });
    if (!user) throw new UnauthorizedException('This account is no longer available');
    return this.toSessionUser(user);
  }

  private async createSession(user: { id: string; displayName: string; email: string; role: string }) {
    const safeUser = this.toSessionUser(user);
    const accessToken = await this.jwt.signAsync({
      sub: safeUser.sub,
      email: safeUser.email,
      displayName: safeUser.displayName,
      role: safeUser.role,
    });
    return { accessToken, user: safeUser };
  }

  private toSessionUser(user: {
    id: string;
    displayName: string;
    email: string;
    role: string;
  }): AuthenticatedUser {
    return {
      sub: user.id,
      displayName: user.displayName,
      email: user.email,
      role: user.role as AuthenticatedUser['role'],
    };
  }
}
