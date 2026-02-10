import { IsEmail, IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateAttemptDto {
  @IsEmail()
  @IsNotEmpty()
  recipientEmail: string;

  @IsMongoId()
  @IsNotEmpty()
  templateId: string;
}
