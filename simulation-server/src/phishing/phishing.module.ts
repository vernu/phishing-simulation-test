import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PhishingController } from './phishing.controller';
import { PhishingService } from './phishing.service';
import { SeedService } from './seed.service';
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
  ],
  controllers: [PhishingController],
  providers: [PhishingService, SeedService],
})
export class PhishingModule {}
