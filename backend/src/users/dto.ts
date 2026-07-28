import { ApiProperty } from '@nestjs/swagger';
import { RoleCode } from '@prisma/client';
import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';
export class CreateUserDto {
  @ApiProperty() @IsEmail() email!: string;
  @ApiProperty() @IsString() @IsNotEmpty() firstName!: string;
  @ApiProperty() @IsString() @IsNotEmpty() lastName!: string;
  @ApiProperty({ enum: RoleCode, default: RoleCode.MANAGER }) @IsEnum(RoleCode) role!: RoleCode;
  @ApiProperty({ minLength: 12, description: 'Temporary password; email invitation delivery is added in a later sprint.' }) @MinLength(12) temporaryPassword!: string;
}
