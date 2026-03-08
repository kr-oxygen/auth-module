import { Injectable } from '@nestjs/common';
import {
  UsersRepository,
  type UserWithoutPassword,
  type UserWithLock,
} from './users.repository';
import type { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async findByEmail(email: string): Promise<User | null> {
    const normalized = email.toLowerCase();
    return this.usersRepository.findByEmail(normalized);
  }

  async findById(id: string): Promise<UserWithoutPassword | null> {
    return this.usersRepository.findById(id);
  }

  async create(data: {
    email: string;
    passwordHash: string;
  }): Promise<UserWithoutPassword> {
    const normalizedEmail = data.email.toLowerCase();
    return this.usersRepository.create({
      email: normalizedEmail,
      passwordHash: data.passwordHash,
      passwordChangedAt: new Date(),
    });
  }

  async incrementFailedAttemptsAndLockIfNeeded(
    userId: string,
    maxAttempts: number,
    lockDurationMinutes: number,
  ): Promise<UserWithLock> {
    const current = await this.usersRepository.getFailedLoginAttempts(userId);
    if (current === null) {
      throw new Error('User not found');
    }
    const newAttempts = current + 1;
    const lockedUntil =
      newAttempts >= maxAttempts
        ? new Date(Date.now() + lockDurationMinutes * 60 * 1000)
        : null;
    return this.usersRepository.updateLockState(
      userId,
      newAttempts,
      lockedUntil,
    );
  }

  async clearLock(userId: string): Promise<void> {
    return this.usersRepository.clearLock(userId);
  }

  async setPasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    return this.usersRepository.setPasswordResetToken(
      userId,
      tokenHash,
      expiresAt,
    );
  }

  async findByPasswordResetTokenHash(tokenHash: string): Promise<User | null> {
    const user =
      await this.usersRepository.findByPasswordResetTokenHash(tokenHash);
    if (
      !user?.passwordResetTokenExpiresAt ||
      user.passwordResetTokenExpiresAt <= new Date()
    ) {
      return null;
    }
    return user;
  }

  async updatePasswordAndClearReset(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    return this.usersRepository.updatePasswordAndClearReset(userId, {
      passwordHash,
      passwordChangedAt: new Date(),
      passwordResetTokenHash: null,
      passwordResetTokenExpiresAt: null,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });
  }

  async getLastPasswordHashes(
    userId: string,
    limit: number,
  ): Promise<string[]> {
    const rows = await this.usersRepository.getLastPasswordHistoryEntries(
      userId,
      limit,
    );
    return rows.map((r) => r.passwordHash);
  }

  async addPasswordToHistory(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    return this.usersRepository.addPasswordToHistory(userId, passwordHash);
  }

  async trimPasswordHistory(userId: string, keepCount: number): Promise<void> {
    const kept = await this.usersRepository.getRecentPasswordHistoryCreatedAts(
      userId,
      keepCount,
    );
    const last = kept.at(-1);
    if (kept.length === keepCount && last) {
      await this.usersRepository.deletePasswordHistoryOlderThan(
        userId,
        last.createdAt,
      );
    }
  }
}
