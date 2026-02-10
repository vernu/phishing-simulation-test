import { IsNotEmpty, IsString } from 'class-validator';

export class SendPhishingDto {
  @IsNotEmpty()
  @IsString()
  to: string;

  @IsNotEmpty()
  @IsString()
  attemptId: string;

  @IsNotEmpty()
  @IsString()
  templateId: string;
}
