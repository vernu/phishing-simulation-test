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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '../shared/guards/api-key.guard';
import { PhishingService } from './phishing.service';
import { SendPhishingDto } from './dto/send-phishing.dto';

@ApiTags('Phishing')
@Controller('phishing')
export class PhishingController {
  constructor(private readonly phishingService: PhishingService) {}

  @Post('send')
  @UseGuards(ApiKeyGuard)
  @ApiOperation({ summary: 'Send a phishing email (API key required)' })
  @ApiSecurity('api-key')
  @ApiBody({ type: SendPhishingDto })
  @ApiResponse({
    status: 200,
    description: 'Phishing email sent successfully',
    schema: {
      example: {
        success: true,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized - Invalid or missing API key' })
  async sendPhishingEmail(@Body() dto: SendPhishingDto): Promise<{ success: boolean }> {
    await this.phishingService.sendPhishingEmail(
      dto.to,
      dto.attemptId,
      dto.templateId,
    );
    return { success: true };
  }

  @Get('click/:attemptId')
  @ApiOperation({ summary: 'Handle click tracking and display awareness page' })
  @ApiParam({
    name: 'attemptId',
    description: 'Phishing attempt ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiResponse({
    status: 200,
    description: 'HTML awareness page',
    content: {
      'text/html': {
        schema: {
          type: 'string',
          example: '<html>...</html>',
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Phishing attempt not found' })
  async handleClick(
    @Param('attemptId') attemptId: string,
    @Res() res: Response,
  ): Promise<void> {
    const html = await this.phishingService.handleClick(attemptId);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  }
}
