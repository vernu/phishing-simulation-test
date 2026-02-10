import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as Handlebars from 'handlebars';
import { MailService } from '../shared/mail.service';
import {
  PhishingAttempt,
  PhishingAttemptDocument,
  PhishingAttemptStatus,
} from './schemas/phishing-attempt.schema';
import {
  PhishingTemplate,
  PhishingTemplateDocument,
} from './schemas/phishing-template.schema';

@Injectable()
export class PhishingService {
  private readonly logger = new Logger(PhishingService.name);
  private emailTemplate: Handlebars.TemplateDelegate;
  private awarenessTemplate: Handlebars.TemplateDelegate;

  constructor(
    @InjectModel(PhishingAttempt.name)
    private readonly attemptModel: Model<PhishingAttemptDocument>,
    @InjectModel(PhishingTemplate.name)
    private readonly templateModel: Model<PhishingTemplateDocument>,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
  ) {
    this.loadTemplates();
  }

  private loadTemplates(): void {
    const templatesDir = path.join(__dirname, '..', 'templates');

    const emailTemplatePath = path.join(templatesDir, 'phishing-email.hbs');
    const emailTemplateSource = fs.readFileSync(emailTemplatePath, 'utf-8');
    this.emailTemplate = Handlebars.compile(emailTemplateSource);

    const awarenessTemplatePath = path.join(templatesDir, 'awareness-page.hbs');
    const awarenessTemplateSource = fs.readFileSync(awarenessTemplatePath, 'utf-8');
    this.awarenessTemplate = Handlebars.compile(awarenessTemplateSource);

    this.logger.log('Handlebars templates loaded');
  }

  async sendPhishingEmail(
    to: string,
    attemptId: string,
    templateId: string,
  ): Promise<void> {
    const template = await this.templateModel.findById(templateId).exec();
    if (!template) {
      throw new NotFoundException(`Template with id ${templateId} not found`);
    }

    const serverUrl = this.configService.get<string>('SERVER_URL', 'http://localhost:3001');
    const trackingLink = `${serverUrl}/phishing/click/${attemptId}`;

    const emailHtml = this.emailTemplate({
      subject: template.subject,
      senderName: template.senderName,
      bodyContent: template.bodyContent,
      trackingLink,
    });

    await this.mailService.sendMail(
      to,
      template.subject,
      emailHtml,
      `"${template.senderName}" <${this.configService.get<string>('MAIL_FROM', 'noreply@phishing-sim.com')}>`,
    );

    await this.attemptModel.findByIdAndUpdate(attemptId, {
      status: PhishingAttemptStatus.SENT,
    });

    this.logger.log(`Phishing email sent to ${to} (attempt: ${attemptId})`);
  }

  async handleClick(attemptId: string): Promise<string> {
    const attempt = await this.attemptModel.findById(attemptId).exec();
    if (!attempt) {
      throw new NotFoundException(`Attempt with id ${attemptId} not found`);
    }

    if (attempt.status !== PhishingAttemptStatus.CLICKED) {
      await this.attemptModel.findByIdAndUpdate(attemptId, {
        status: PhishingAttemptStatus.CLICKED,
        clickedAt: new Date(),
      });
      this.logger.log(`Phishing link clicked for attempt: ${attemptId}`);
    }

    return this.awarenessTemplate({});
  }
}
