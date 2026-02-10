import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from '../auth/auth.module';
import { PhishingAttemptsController } from './phishing-attempts.controller';
import { PhishingAttemptsService } from './phishing-attempts.service';
import {
  PhishingAttempt,
  PhishingAttemptSchema,
} from './schemas/phishing-attempt.schema';
import {
  PhishingTemplate,
  PhishingTemplateSchema,
} from './schemas/phishing-template.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PhishingAttempt.name, schema: PhishingAttemptSchema },
      { name: PhishingTemplate.name, schema: PhishingTemplateSchema },
    ]),
    HttpModule,
    AuthModule,
  ],
  controllers: [PhishingAttemptsController],
  providers: [PhishingAttemptsService],
})
export class PhishingAttemptsModule {}
