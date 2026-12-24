import { Type } from 'class-transformer';
import {
  IsArray, IsEmail, IsOptional, IsString, IsUrl, MaxLength, ValidateNested,
} from 'class-validator';

class CreateUserProfileDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}

export class CreateUserDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CreateUserProfileDto)
  profile?: CreateUserProfileDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];
}
