import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { User } from '@prisma/client';

export type UserWithoutPassword = {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

const userWithoutPasswordSelect = {
  id: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type UserWithLock = Pick<
  User,
  'id' | 'lockedUntil' | 'failedLoginAttempts'
>;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<UserWithoutPassword | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: userWithoutPasswordSelect,
    });
  }

  async create(data: {
    email: string;
    passwordHash: string;
    passwordChangedAt: Date;
  }): Promise<UserWithoutPassword> {
    return this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        passwordChangedAt: data.passwordChangedAt,
      },
      select: userWithoutPasswordSelect,
    });
  }

  async getFailedLoginAttempts(userId: string): Promise<number | null> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { failedLoginAttempts: true },
    });
    return user?.failedLoginAttempts ?? null;
  }

  async updateLockState(
    userId: string,
    failedLoginAttempts: number,
    lockedUntil: Date | null,
  ): Promise<UserWithLock> {
    const result = await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts, lockedUntil },
      select: { id: true, lockedUntil: true, failedLoginAttempts: true },
    });
    return result;
  }

  async clearLock(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });
  }

  async setPasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        passwordResetTokenHash: tokenHash,
        passwordResetTokenExpiresAt: expiresAt,
      },
    });
  }

  async findByPasswordResetTokenHash(tokenHash: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: { passwordResetTokenHash: tokenHash },
    });
  }

  async updatePasswordAndClearReset(
    userId: string,
    data: {
      passwordHash: string;
      passwordChangedAt: Date;
      passwordResetTokenHash: null;
      passwordResetTokenExpiresAt: null;
      failedLoginAttempts: number;
      lockedUntil: null;
    },
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async getLastPasswordHistoryEntries(
    userId: string,
    limit: number,
  ): Promise<{ passwordHash: string }[]> {
    return await this.prisma.passwordHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { passwordHash: true },
    });
  }

  async addPasswordToHistory(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    await this.prisma.passwordHistory.create({
      data: { userId, passwordHash },
    });
  }

  async getRecentPasswordHistoryCreatedAts(
    userId: string,
    keepCount: number,
  ): Promise<{ createdAt: Date }[]> {
    return await this.prisma.passwordHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: keepCount,
      select: { createdAt: true },
    });
  }

  async deletePasswordHistoryOlderThan(
    userId: string,
    beforeCreatedAt: Date,
  ): Promise<void> {
    await this.prisma.passwordHistory.deleteMany({
      where: { userId, createdAt: { lt: beforeCreatedAt } },
    });
  }
}
