import {
  Injectable,
  Inject,
  UnauthorizedException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'node:crypto';
import { randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service';
import { ActiveTokenRepository } from './active-token.repository';
import type { UserWithoutPassword } from '../users/users.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { PasswordPolicyService } from './password-policy.service';
import { CONFIG_KEYS } from '../common/constants/config-keys';
import { getConfigNumber } from '../common/utils/config';
import {
  PASSWORD_RESET_MAILER,
  type PasswordResetMailer,
} from './mailer/password-reset.mailer';

const RESET_TOKEN_BYTES = 32;
const RESET_TOKEN_EXPIRY_HOURS = 1;
const DEFAULT_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

function getExpFromJwtPayload(decoded: unknown): number | undefined {
  if (decoded === null || typeof decoded !== 'object' || !('exp' in decoded))
    return undefined;
  const exp = (decoded as Record<string, unknown>).exp;
  return typeof exp === 'number' ? exp : undefined;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly passwordPolicyService: PasswordPolicyService,
    private readonly activeTokenRepository: ActiveTokenRepository,
    @Inject(PASSWORD_RESET_MAILER)
    private readonly passwordResetMailer: PasswordResetMailer,
  ) {}

  async register(dto: RegisterDto): Promise<UserWithoutPassword> {
    const policyResult = this.passwordPolicyService.validate(dto.password);
    if (!policyResult.valid) {
      throw new BadRequestException(policyResult.errors);
    }
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
    });
    const historyCount = getConfigNumber(
      this.configService,
      CONFIG_KEYS.PASSWORD_HISTORY_COUNT,
      5,
    );
    if (historyCount > 0) {
      await this.usersService.addPasswordToHistory(user.id, passwordHash);
    }
    return user;
  }

  async login(dto: LoginDto): Promise<{ accessToken: string }> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const now = new Date();
    const lockedUntil = user.lockedUntil;
    if (lockedUntil && lockedUntil > now) {
      throw new ForbiddenException({
        message:
          'Account is temporarily locked due to too many failed attempts',
        lockedUntil: lockedUntil.toISOString(),
      });
    }
    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      const maxAttempts = getConfigNumber(
        this.configService,
        CONFIG_KEYS.MAX_LOGIN_ATTEMPTS,
        5,
      );
      const lockMinutes = getConfigNumber(
        this.configService,
        CONFIG_KEYS.LOCKOUT_DURATION_MINUTES,
        15,
      );
      await this.usersService.incrementFailedAttemptsAndLockIfNeeded(
        user.id,
        maxAttempts,
        lockMinutes,
      );
      throw new UnauthorizedException('Invalid credentials');
    }
    await this.usersService.clearLock(user.id);
    const jti = randomUUID();
    const accessToken = this.jwtService.sign({ sub: user.id, jti });
    const exp = getExpFromJwtPayload(this.jwtService.decode(accessToken));
    const expiresAt =
      exp != null
        ? new Date(exp * 1000)
        : new Date(Date.now() + DEFAULT_TOKEN_EXPIRY_MS);
    await this.activeTokenRepository.add(user.id, jti, expiresAt);
    return { accessToken };
  }

  async logout(jti: string): Promise<void> {
    await this.activeTokenRepository.removeByJti(jti);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersService.findByEmail(email);
    if (user) {
      const token = crypto.randomBytes(RESET_TOKEN_BYTES).toString('base64url');
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const expiresAt = new Date(
        Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000,
      );
      await this.usersService.setPasswordResetToken(
        user.id,
        tokenHash,
        expiresAt,
      );
      const baseUrl = this.configService.get<string>(
        CONFIG_KEYS.FRONTEND_RESET_PASSWORD_URL,
        'http://localhost:5000/reset-password',
      );
      const resetLink = `${baseUrl.replace(/\/$/, '')}?token=${token}`;
      await this.passwordResetMailer.sendResetLink(user.email, resetLink);
    }
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const tokenHash = crypto
      .createHash('sha256')
      .update(dto.token)
      .digest('hex');
    const user =
      await this.usersService.findByPasswordResetTokenHash(tokenHash);
    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }
    const policyResult = this.passwordPolicyService.validate(dto.newPassword);
    if (!policyResult.valid) {
      throw new BadRequestException(policyResult.errors);
    }
    const historyCount = getConfigNumber(
      this.configService,
      CONFIG_KEYS.PASSWORD_HISTORY_COUNT,
      5,
    );
    if (historyCount > 0) {
      const isReuse = await this.isPasswordReuse(
        user.id,
        user.passwordHash,
        dto.newPassword,
        historyCount,
      );
      if (isReuse) {
        throw new BadRequestException('Cannot reuse a recent password');
      }
      await this.usersService.addPasswordToHistory(user.id, user.passwordHash);
    }
    const passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.usersService.updatePasswordAndClearReset(user.id, passwordHash);
    if (historyCount > 0) {
      await this.usersService.trimPasswordHistory(user.id, historyCount);
    }
  }

  private async isPasswordReuse(
    userId: string,
    currentHash: string,
    newPassword: string,
    historyCount: number,
  ): Promise<boolean> {
    const hashesToCheck = [
      currentHash,
      ...(await this.usersService.getLastPasswordHashes(userId, historyCount)),
    ];
    for (const hash of hashesToCheck) {
      const match = await bcrypt.compare(newPassword, hash);
      if (match) return true;
    }
    return false;
  }
}
