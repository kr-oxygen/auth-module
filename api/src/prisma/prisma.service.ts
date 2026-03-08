import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(adapter: PrismaPg) {
    super({
      adapter,
      errorFormat: 'minimal',
      log: ['warn', 'error', 'info'],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
export const prismaServiceFactory = {
  provide: PrismaService,
  useFactory: () => {
    const dbConf = process.env.DATABASE_URL;

    if (!dbConf) {
      throw new Error('Database configuration is missing');
    }
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });

    const prisma = new PrismaService(adapter);

    return prisma;
  },
};
