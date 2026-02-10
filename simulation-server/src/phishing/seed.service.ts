import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  PhishingTemplate,
  PhishingTemplateDocument,
} from './schemas/phishing-template.schema';

const DEFAULT_TEMPLATES = [
  {
    name: 'Fake Invoice',
    subject: 'Urgent: Your Invoice #INV-29847 is Overdue',
    senderName: 'Billing Department',
    bodyContent: `
      <p>Dear Customer,</p>
      <p>We noticed that your invoice <strong>#INV-29847</strong> dated last month is still unpaid.
      To avoid late fees and service interruption, please review and settle your balance immediately.</p>
      <p>Please click the button below to view your invoice details and process the payment:</p>
    `,
  },
  {
    name: 'Password Reset',
    subject: 'Action Required: Reset Your Password Now',
    senderName: 'Security Team',
    bodyContent: `
      <p>Hello,</p>
      <p>We detected unusual sign-in activity on your account. For your security,
      we have temporarily limited access to your account.</p>
      <p>Please reset your password immediately by clicking the button below:</p>
    `,
  },
  {
    name: 'Account Verification',
    subject: 'Verify Your Account Information',
    senderName: 'Account Services',
    bodyContent: `
      <p>Dear User,</p>
      <p>As part of our ongoing security review, we require all users to verify their
      account information. Failure to verify within 24 hours may result in temporary
      account suspension.</p>
      <p>Please click below to verify your account:</p>
    `,
  },
];

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(PhishingTemplate.name)
    private readonly templateModel: Model<PhishingTemplateDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.templateModel.countDocuments().exec();
    if (count === 0) {
      await this.templateModel.insertMany(DEFAULT_TEMPLATES);
      this.logger.log(
        `Seeded ${DEFAULT_TEMPLATES.length} default phishing templates`,
      );
    } else {
      this.logger.log(
        `Skipping seed: ${count} templates already exist`,
      );
    }
  }
}
