import { Global, Module } from '@nestjs/common';
import { PrismaService, prismaServiceFactory } from './prisma.service';

@Global()
@Module({
  providers: [prismaServiceFactory],
  exports: [PrismaService],
})
export class PrismaModule {}
