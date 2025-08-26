import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  position: string;

  @ApiPropertyOptional()
  phone?: string;

  @ApiProperty()
  password: string;
}

export class UpdateEmployeeDto {
  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  email?: string;

  @ApiPropertyOptional()
  position?: string;

  @ApiPropertyOptional()
  phone?: string;
}
