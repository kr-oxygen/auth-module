import { Injectable } from '@nestjs/common';
import type { PasswordResetMailer } from './password-reset.mailer';

@Injectable()
export class ConsolePasswordResetMailer implements PasswordResetMailer {
  sendResetLink(email: string, resetLink: string): Promise<void> {
    console.log('[PasswordReset] Reset link for', email, ':', resetLink);

    return Promise.resolve();
  }
}
