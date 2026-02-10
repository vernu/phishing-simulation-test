import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private transporter: Transporter;
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const smtpUrl = this.configService.get<string>('SMTP_URL');

    if (!smtpUrl) {
      this.logger.warn('SMTP_URL is not configured. Email sending will fail.');
      return;
    }

    this.transporter = nodemailer.createTransport(smtpUrl);
    this.logger.log('SMTP transporter initialized');
  }

  async sendMail(
    to: string,
    subject: string,
    html: string,
    from?: string,
  ): Promise<void> {
    if (!this.transporter) {
      throw new Error('SMTP transporter is not configured. Set SMTP_URL env variable.');
    }

    const defaultFrom = this.configService.get<string>('MAIL_FROM', 'noreply@phishing-sim.com');

    await this.transporter.sendMail({
      from: from ?? defaultFrom,
      to,
      subject,
      html,
    });

    this.logger.log(`Email sent to ${to} with subject "${subject}"`);
  }
}
