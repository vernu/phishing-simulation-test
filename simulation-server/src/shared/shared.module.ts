import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { ApiKeyGuard } from './guards/api-key.guard';

@Global()
@Module({
  providers: [MailService, ApiKeyGuard],
  exports: [MailService, ApiKeyGuard],
})
export class SharedModule {}
