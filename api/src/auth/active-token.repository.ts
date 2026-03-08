import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ActiveTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async add(userId: string, jti: string, expiresAt: Date): Promise<void> {
    await this.prisma.activeToken.create({
      data: { userId, jti, expiresAt },
    });
  }

  async removeByJti(jti: string): Promise<void> {
    await this.prisma.activeToken.deleteMany({
      where: { jti },
    });
  }

  async isActive(jti: string, userId: string): Promise<boolean> {
    const token = await this.prisma.activeToken.findUnique({
      where: { jti },
    });
    if (!token || token.userId !== userId) return false;
    if (token.expiresAt <= new Date()) return false;
    return true;
  }
}
