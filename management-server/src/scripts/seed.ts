import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../auth/schemas/user.schema';
import {
  PhishingTemplate,
  PhishingTemplateDocument,
} from '../phishing-attempts/schemas/phishing-template.schema';
import * as bcrypt from 'bcrypt';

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

async function bootstrap() {
  const logger = new Logger('SeedScript');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error', 'warn'],
  });

  try {
    // Get models
    const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
    const templateModel = app.get<Model<PhishingTemplateDocument>>(
      getModelToken(PhishingTemplate.name),
    );

    // Seed admin user
    const adminEmail =
      process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const adminPassword =
      process.env.SEED_ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await userModel.findOne({ email: adminEmail }).exec();
    if (existingAdmin) {
      logger.log(`Admin user with email ${adminEmail} already exists, skipping...`);
    } else {
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(adminPassword, saltRounds);

      await userModel.create({
        email: adminEmail,
        passwordHash,
        role: UserRole.ADMIN,
      });

      logger.log(
        `✓ Created admin user: ${adminEmail} (password: ${adminPassword})`,
      );
    }

    // Seed phishing templates
    const templateCount = await templateModel.countDocuments().exec();
    if (templateCount === 0) {
      await templateModel.insertMany(DEFAULT_TEMPLATES);
      logger.log(
        `✓ Seeded ${DEFAULT_TEMPLATES.length} phishing email templates`,
      );
    } else {
      logger.log(
        `Phishing templates already exist (${templateCount} found), skipping...`,
      );
    }

    logger.log('✓ Seed script completed successfully');
  } catch (error) {
    logger.error('✗ Seed script failed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

bootstrap();
