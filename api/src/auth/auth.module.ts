import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { CONFIG_KEYS } from '../common/constants/config-keys';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { ActiveTokenRepository } from './active-token.repository';
import { PasswordPolicyService } from './password-policy.service';
import { PASSWORD_RESET_MAILER } from './mailer/password-reset.mailer';
import { ConsolePasswordResetMailer } from './mailer/console-password-reset.mailer';

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>(CONFIG_KEYS.JWT_SECRET),
        signOptions: {
          expiresIn: configService.get(CONFIG_KEYS.JWT_EXPIRES_IN, '7d'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    AuthService,
    JwtStrategy,
    ActiveTokenRepository,
    PasswordPolicyService,
    {
      provide: PASSWORD_RESET_MAILER,
      useClass: ConsolePasswordResetMailer,
    },
  ],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
