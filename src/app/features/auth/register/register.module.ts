import { CredentialsModule } from '@/app/features/auth/credentials.module';
import { RegisterController } from '@/app/features/auth/register/controllers/register.controller';
import { RegisterService } from '@/app/features/auth/register/services/register.service';
import { Users } from '@/app/features/auth/entities/users.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * TypeOrmModule.forFeature([Users]) registra el repository de Users en el scope
 * de este modulo para poder inyectarlo dentro de RegisterService */
@Module({
  imports: [CredentialsModule, TypeOrmModule.forFeature([Users])],
  controllers: [RegisterController],
  providers: [RegisterService],
})
export class RegisterModule {}
