import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateTaskDto {
  @ApiProperty({ example: 'Complete project setup' })
  @IsString()
  @MaxLength(255)
  title!: string;

  @ApiProperty({ example: 'Initialize NestJS project with all dependencies', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
