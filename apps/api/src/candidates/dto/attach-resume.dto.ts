import { IsString, MaxLength, MinLength } from 'class-validator';

export class AttachResumeDto {
  @IsString()
  @MinLength(10)
  @MaxLength(50000)
  resumeText!: string;
}
