import { CredentialsModule } from '@/app/features/auth/credentials.module';
import { LoginController } from '@/app/features/auth/login/controllers/login.controller';
import { LoginService } from '@/app/features/auth/login/services/login.service';
import { Users } from '@/app/features/auth/entities/users.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * TypeOrmModule.forFeature([Users]) registra el repository de Users en el scope
 * de este modulo para poder inyectarlo dentro de LoginService */
@Module({
  imports: [CredentialsModule, TypeOrmModule.forFeature([Users])],
  controllers: [LoginController],
  providers: [LoginService],
})
export class LoginModule {}
