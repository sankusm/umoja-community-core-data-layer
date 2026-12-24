import { IsMongoId, IsString, MaxLength } from 'class-validator';

export class CreateCommunityDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsString()
  @MaxLength(1000)
  description: string;

  @IsString()
  @MaxLength(80)
  type: string;

  // Temporary acting-user field until authentication is introduced.
  @IsMongoId()
  userId: string;
}
