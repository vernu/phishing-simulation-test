import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PhishingAttemptsService } from './phishing-attempts.service';
import { CreateAttemptDto } from './dto/create-attempt.dto';

@ApiTags('Phishing Attempts')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@ApiBearerAuth('JWT-auth')
export class PhishingAttemptsController {
  constructor(
    private readonly phishingAttemptsService: PhishingAttemptsService,
  ) {}

  @Get('phishing-attempts')
  @ApiOperation({ summary: 'Get all phishing attempts (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'List of all phishing attempts',
    schema: {
      example: [
        {
          _id: '507f1f77bcf86cd799439011',
          recipientEmail: 'target@example.com',
          templateId: '507f1f77bcf86cd799439012',
          status: 'sent',
          sentAt: '2024-01-01T00:00:00.000Z',
          clickedAt: null,
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  async getAll() {
    return this.phishingAttemptsService.getAll();
  }

  @Get('phishing-templates')
  @ApiOperation({ summary: 'Get all phishing templates (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'List of all phishing templates',
    schema: {
      example: [
        {
          _id: '507f1f77bcf86cd799439012',
          name: 'Urgent Password Reset',
          subject: 'Your password will expire soon',
          body: 'Please click here to reset your password...',
        },
      ],
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  async getTemplates() {
    return this.phishingAttemptsService.getTemplates();
  }

  @Post('phishing-attempts')
  @ApiOperation({ summary: 'Create a new phishing attempt (Admin only)' })
  @ApiBody({ type: CreateAttemptDto })
  @ApiResponse({
    status: 201,
    description: 'Phishing attempt successfully created',
    schema: {
      example: {
        _id: '507f1f77bcf86cd799439011',
        recipientEmail: 'target@example.com',
        templateId: '507f1f77bcf86cd799439012',
        status: 'pending',
        sentAt: null,
        clickedAt: null,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin role required' })
  async create(@Body() dto: CreateAttemptDto) {
    return this.phishingAttemptsService.createAttempt(
      dto.recipientEmail,
      dto.templateId,
    );
  }
}
