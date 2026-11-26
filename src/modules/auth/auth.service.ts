import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';
import { DRIZZLE_DB, type DrizzleDb } from '../../database/database.module.js';
import {
  userNotificationPreferences,
  users,
} from '../../database/schema/users.schema.js';
import type { LoginDto, RegisterDto } from './dto/auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail));

    if (!user) {
      throw new UnauthorizedException('Email atau kata sandi SSO salah.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Email atau kata sandi SSO salah.');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: this.serializeUser(user),
    };
  }

  async register(dto: RegisterDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const [existing] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail));

    if (existing) {
      throw new ConflictException('Email sudah terdaftar.');
    }

    if (dto.nim) {
      const [existingNim] = await this.db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.nim, dto.nim));
      if (existingNim) {
        throw new ConflictException('NIM sudah terdaftar.');
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const [created] = await this.db
      .insert(users)
      .values({
        email: normalizedEmail,
        passwordHash,
        fullName: dto.fullName,
        nim: dto.nim ?? null,
        faculty: dto.faculty ?? '',
        studyProgram: dto.studyProgram ?? '',
        phoneNumber: dto.phoneNumber ?? '',
        isSsoVerified: true,
        role: 'student',
      })
      .returning();

    await this.db
      .insert(userNotificationPreferences)
      .values({ userId: created.id })
      .onConflictDoNothing();

    const accessToken = await this.jwtService.signAsync({
      sub: created.id,
      email: created.email,
      role: created.role,
    });

    return {
      accessToken,
      user: this.serializeUser(created),
    };
  }

  async getMe(userId: string) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new UnauthorizedException('Akun tidak ditemukan.');
    }
    return this.serializeUser(user);
  }

  private serializeUser(user: typeof users.$inferSelect) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      nim: user.nim ?? '',
      faculty: user.faculty,
      studyProgram: user.studyProgram,
      phoneNumber: user.phoneNumber,
      isSsoVerified: user.isSsoVerified,
      role: user.role,
    };
  }
}
