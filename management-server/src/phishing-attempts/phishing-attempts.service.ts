import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import {
  PhishingAttempt,
  PhishingAttemptDocument,
} from './schemas/phishing-attempt.schema';
import {
  PhishingTemplate,
  PhishingTemplateDocument,
} from './schemas/phishing-template.schema';

@Injectable()
export class PhishingAttemptsService {
  private readonly logger = new Logger(PhishingAttemptsService.name);

  constructor(
    @InjectModel(PhishingAttempt.name)
    private readonly attemptModel: Model<PhishingAttemptDocument>,
    @InjectModel(PhishingTemplate.name)
    private readonly templateModel: Model<PhishingTemplateDocument>,
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async getAll(): Promise<PhishingAttemptDocument[]> {
    return this.attemptModel
      .find()
      .populate('templateId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getTemplates(): Promise<PhishingTemplateDocument[]> {
    return this.templateModel.find().exec();
  }

  async createAttempt(
    recipientEmail: string,
    templateId: string,
  ): Promise<PhishingAttemptDocument> {
    const attempt = new this.attemptModel({
      recipientEmail,
      templateId: new Types.ObjectId(templateId),
    });
    const savedAttempt = await attempt.save();

    const simulationServerUrl = this.configService.get<string>(
      'SIMULATION_SERVER_URL',
      'http://localhost:3001',
    );
    const apiKey = this.configService.get<string>('API_KEY');

    try {
      await firstValueFrom(
        this.httpService.post(
          `${simulationServerUrl}/phishing/send`,
          {
            to: recipientEmail,
            attemptId: savedAttempt._id.toString(),
            templateId,
          },
          {
            headers: {
              'x-api-key': apiKey,
            },
          },
        ),
      );
      this.logger.log(
        `Phishing attempt created and email send triggered for ${recipientEmail}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to trigger email send for attempt ${savedAttempt._id}: ${error.message}`,
      );
      throw error;
    }

    return savedAttempt.populate('templateId');
  }
}
