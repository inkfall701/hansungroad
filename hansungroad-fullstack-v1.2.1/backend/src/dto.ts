import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsEmail, IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TERMS, type Term } from './domain/types.js';

export class CredentialsDto {
  @ApiProperty() @IsEmail() @MaxLength(254) email!: string;
  @ApiProperty({ minLength: 12 }) @IsString() @MinLength(12) @MaxLength(128) password!: string;
}
export class ProfileDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(50) displayName!: string;
  @ApiProperty() @IsInt() @Min(2000) @Max(2100) entryYear!: number;
  @ApiProperty() @IsInt() @Min(2000) @Max(2100) currentYear!: number;
  @ApiProperty({ enum: TERMS }) @IsEnum(TERMS) currentTerm!: Term;
  @ApiProperty() @IsInt() @Min(1) @Max(30) studyTerm!: number;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(60) track1!: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(60) track2!: string;
  @ApiProperty() @IsString() @MaxLength(500) goal!: string;
  @ApiProperty() @IsInt() @Min(1) expectedRevision!: number;
}
export class SlotDto {
  @ApiProperty() @IsInt() @Min(2000) @Max(2100) year!: number;
  @ApiProperty({ enum: TERMS }) @IsEnum(TERMS) term!: Term;
}
export class EntryDto extends SlotDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(50) code!: string;
}
export class AcademicTermDto extends SlotDto {
  @ApiProperty({ enum: ['ENROLLED', 'LEAVE', 'UNKNOWN'] }) @IsEnum({ ENROLLED: 'ENROLLED', LEAVE: 'LEAVE', UNKNOWN: 'UNKNOWN' }) status!: string;
  @ApiProperty() @IsString() @MaxLength(500) note!: string;
  @ApiProperty() @IsInt() @Min(1) expectedRevision!: number;
}
export class HistoryDto extends EntryDto {
  @ApiProperty({ enum: ['DONE', 'DOING', 'FAILED', 'CANCELLED', 'UNKNOWN'] })
  @IsEnum({ DONE: 'DONE', DOING: 'DOING', FAILED: 'FAILED', CANCELLED: 'CANCELLED', UNKNOWN: 'UNKNOWN' }) status!: 'DONE' | 'DOING' | 'FAILED' | 'CANCELLED' | 'UNKNOWN';
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(10) grade?: string;
  @ApiProperty() @IsBoolean() recognitionVerified!: boolean;
  @ApiProperty() @IsString() @MaxLength(500) note!: string;
  @ApiProperty() @IsInt() @Min(1) expectedRevision!: number;
}
export class PlanDto {
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(100) name!: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(60) track1!: string;
  @ApiProperty() @IsString() @MinLength(1) @MaxLength(60) track2!: string;
  @ApiProperty() @IsString() @MaxLength(500) goal!: string;
  @ApiProperty() @IsBoolean() isPublic!: boolean;
  @ApiProperty({ type: [EntryDto] }) @IsArray() @ArrayMaxSize(500) @ValidateNested({ each: true }) @Type(() => EntryDto) items!: EntryDto[];
  @ApiProperty({ type: [SlotDto] }) @IsArray() @ArrayMaxSize(40) @ValidateNested({ each: true }) @Type(() => SlotDto) leaveTerms!: SlotDto[];
  @ApiProperty({ type: [String] }) @IsArray() @ArrayMaxSize(5) @IsString({ each: true }) @MaxLength(1000, { each: true }) futureGoals!: string[];
}
export class UpdatePlanDto extends PlanDto {
  @ApiProperty() @IsInt() @Min(1) expectedVersion!: number;
}
export class SimulationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(1) @MaxLength(60) track1?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(1) @MaxLength(60) track2?: string;
  @ApiPropertyOptional({ type: [SlotDto] }) @IsOptional() @IsArray() @ArrayMaxSize(40) @ValidateNested({ each: true }) @Type(() => SlotDto) leaveTerms?: SlotDto[];
}
export class RecoveryDto {
  @ApiProperty({ type: [String] }) @IsArray() @ArrayMaxSize(100) @ArrayUnique() @IsString({ each: true }) @MaxLength(50, { each: true }) retakeCodes!: string[];
}
export class VersionDto {
  @ApiProperty() @IsInt() @Min(1) expectedVersion!: number;
}
