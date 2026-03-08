import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CONFIG_KEYS } from '../common/constants/config-keys';
import { getConfigNumber, getConfigBoolean } from '../common/utils/config';

export interface PasswordPolicyResult {
  valid: boolean;
  errors: string[];
}

@Injectable()
export class PasswordPolicyService {
  constructor(private readonly configService: ConfigService) {}

  validate(password: string): PasswordPolicyResult {
    const errors: string[] = [];
    const minLength = getConfigNumber(
      this.configService,
      CONFIG_KEYS.PASSWORD_MIN_LENGTH,
      8,
    );
    const maxLength = getConfigNumber(
      this.configService,
      CONFIG_KEYS.PASSWORD_MAX_LENGTH,
      128,
    );
    const requireUppercase = getConfigBoolean(
      this.configService,
      CONFIG_KEYS.PASSWORD_REQUIRE_UPPERCASE,
      true,
    );
    const requireLowercase = getConfigBoolean(
      this.configService,
      CONFIG_KEYS.PASSWORD_REQUIRE_LOWERCASE,
      true,
    );
    const requireDigit = getConfigBoolean(
      this.configService,
      CONFIG_KEYS.PASSWORD_REQUIRE_DIGIT,
      true,
    );
    const requireSpecial = getConfigBoolean(
      this.configService,
      CONFIG_KEYS.PASSWORD_REQUIRE_SPECIAL,
      true,
    );

    if (password.length < minLength) {
      errors.push(`Password must be at least ${minLength} characters`);
    }
    if (password.length > maxLength) {
      errors.push(`Password must be at most ${maxLength} characters`);
    }
    if (requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (requireDigit && !/\d/.test(password)) {
      errors.push('Password must contain at least one digit');
    }
    if (
      requireSpecial &&
      !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)
    ) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
