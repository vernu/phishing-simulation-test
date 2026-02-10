import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PhishingAttemptsService } from './phishing-attempts.service';
import { CreateAttemptDto } from './dto/create-attempt.dto';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class PhishingAttemptsController {
  constructor(
    private readonly phishingAttemptsService: PhishingAttemptsService,
  ) {}

  @Get('phishing-attempts')
  async getAll() {
    return this.phishingAttemptsService.getAll();
  }

  @Get('phishing-templates')
  async getTemplates() {
    return this.phishingAttemptsService.getTemplates();
  }

  @Post('phishing-attempts')
  async create(@Body() dto: CreateAttemptDto) {
    return this.phishingAttemptsService.createAttempt(
      dto.recipientEmail,
      dto.templateId,
    );
  }
}
