import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { CONFIG_KEYS } from '../../common/constants/config-keys';
import { UsersService } from '../../users/users.service';
import { ActiveTokenRepository } from '../active-token.repository';
import type { UserWithoutPassword } from '../../users/users.repository';

export type JwtPayload = { sub: string; jti: string };

export type UserWithJti = UserWithoutPassword & { jti: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly activeTokenRepository: ActiveTokenRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>(CONFIG_KEYS.JWT_SECRET),
    });
  }

  async validate(payload: JwtPayload): Promise<UserWithJti> {
    const isActive = await this.activeTokenRepository.isActive(
      payload.jti,
      payload.sub,
    );
    if (!isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return { ...user, jti: payload.jti };
  }
}
