export const PASSWORD_RESET_MAILER = Symbol('PasswordResetMailer');

export interface PasswordResetMailer {
  sendResetLink(email: string, resetLink: string): Promise<void>;
}
