import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateDiagramDto {
  @ApiPropertyOptional({ example: 'v1 — happy path' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string;
}

export class UpdateDiagramDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({
    description: 'React Flow document: { version, nodes, edges }',
    example: { version: 1, nodes: [], edges: [] },
  })
  @IsOptional()
  @IsObject()
  graph?: unknown; // shape checked by validateGraph(); class-validator only gates the type
}
