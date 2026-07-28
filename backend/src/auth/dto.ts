import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from 'class-validator';
export class RegisterDto {
  @ApiProperty() @IsString() @IsNotEmpty() organizationName!: string;
  @ApiProperty({ example: 'acme' }) @Matches(/^[a-z0-9-]{3,48}$/) organizationSlug!: string;
  @ApiProperty() @IsString() @IsNotEmpty() firstName!: string;
  @ApiProperty() @IsString() @IsNotEmpty() lastName!: string;
  @ApiProperty({ example: 'owner@acme.com' }) @IsEmail() email!: string;
  @ApiProperty({ minLength: 12 }) @MinLength(12) password!: string;
}
export class LoginDto { @ApiProperty() @IsEmail() email!: string; @ApiProperty() @IsString() password!: string; }
export class RefreshDto { @ApiProperty() @IsString() refreshToken!: string; }
