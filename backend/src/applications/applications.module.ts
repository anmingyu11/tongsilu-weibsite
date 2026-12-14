import { Module } from '@nestjs/common';
import { FeishuNotifyService } from '../notifications/feishu-notify.service';
import { AdminApplicationsController } from './admin-applications.controller';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';
import { AdminTokenGuard } from './guards/admin-token.guard';
import { RateLimitService } from './rate-limit.service';

@Module({
  controllers: [ApplicationsController, AdminApplicationsController],
  providers: [
    ApplicationsService,
    RateLimitService,
    AdminTokenGuard,
    FeishuNotifyService,
  ],
})
export class ApplicationsModule {}
