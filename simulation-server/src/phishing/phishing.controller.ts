import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiKeyGuard } from '../shared/guards/api-key.guard';
import { PhishingService } from './phishing.service';
import { SendPhishingDto } from './dto/send-phishing.dto';

@Controller('phishing')
export class PhishingController {
  constructor(private readonly phishingService: PhishingService) {}

  @Post('send')
  @UseGuards(ApiKeyGuard)
  async sendPhishingEmail(@Body() dto: SendPhishingDto): Promise<{ success: boolean }> {
    await this.phishingService.sendPhishingEmail(
      dto.to,
      dto.attemptId,
      dto.templateId,
    );
    return { success: true };
  }

  @Get('click/:attemptId')
  async handleClick(
    @Param('attemptId') attemptId: string,
    @Res() res: Response,
  ): Promise<void> {
    const html = await this.phishingService.handleClick(attemptId);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  }
}
