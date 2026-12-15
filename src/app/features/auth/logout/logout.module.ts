import { LogoutController } from '@/app/features/auth/logout/controllers/logout.controller';
import { LogoutService } from '@/app/features/auth/logout/services/logout.service';
import { Module } from '@nestjs/common';

@Module({
  controllers: [LogoutController],
  providers: [LogoutService],
})
export class LogoutModule {}
