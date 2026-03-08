import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Reset token from the email link query parameter',
  })
  @IsString()
  @MinLength(1, { message: 'Token is required' })
  token: string;

  @ApiProperty({
    example: 'NewSecureP@ss1',
    description: 'New password (must meet password policy)',
  })
  @IsString()
  @MinLength(1, { message: 'New password is required' })
  newPassword: string;
}
