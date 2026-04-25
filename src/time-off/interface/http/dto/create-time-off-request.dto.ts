import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive, IsString, MinLength } from 'class-validator';

export class CreateTimeOffRequestDto {
  @ApiProperty({ example: 'emp-1' })
  @IsString()
  @MinLength(1)
  employeeId!: string;

  @ApiProperty({ example: 'loc-1' })
  @IsString()
  @MinLength(1)
  locationId!: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  @IsPositive()
  daysRequested!: number;
}
