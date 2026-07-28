import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Matches } from 'class-validator';
export class CreateBranchDto {
  @ApiProperty({ example: 'Cairo Headquarters' }) @IsString() @IsNotEmpty() name!: string;
  @ApiProperty({ example: 'CAI-HQ' }) @Matches(/^[A-Z0-9-]{2,16}$/) code!: string;
}
