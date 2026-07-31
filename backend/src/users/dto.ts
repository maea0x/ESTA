import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsString, MinLength } from 'class-validator';

export type RoleCode = 'OWNER' | 'ADMIN' | 'MANAGER' | 'ACCOUNTANT' | 'SALES' | 'INVENTORY_VIEWER';

export class CreateUserDto {
  @ApiProperty() @IsEmail() email!: string;
  @ApiProperty() @IsString() @IsNotEmpty() firstName!: string;
  @ApiProperty() @IsString() @IsNotEmpty() lastName!: string;
  @ApiProperty({ enum: ['OWNER', 'ADMIN', 'MANAGER', 'ACCOUNTANT', 'SALES', 'INVENTORY_VIEWER'], default: 'MANAGER' })
  @IsEnum(['OWNER', 'ADMIN', 'MANAGER', 'ACCOUNTANT', 'SALES', 'INVENTORY_VIEWER'])
  role!: RoleCode;
  @ApiProperty({ minLength: 12, description: 'Temporary password; email invitation delivery is added in a later sprint.' })
  @MinLength(12)
  temporaryPassword!: string;
}
