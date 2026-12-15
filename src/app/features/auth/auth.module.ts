import { LoginModule } from '@/app/features/auth/login/login.module';
import { LogoutModule } from '@/app/features/auth/logout/logout.module';
import { RegisterModule } from '@/app/features/auth/register/register.module';
import { Module } from '@nestjs/common';

@Module({
  imports: [LoginModule, LogoutModule, RegisterModule],
})
export class AuthModule {}
