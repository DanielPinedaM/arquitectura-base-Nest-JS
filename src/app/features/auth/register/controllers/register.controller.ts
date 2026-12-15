import { RegisterService } from '@/app/features/auth/register/services/register.service';
import { IRegisterResponse } from '@/app/features/auth/register/data-types/interface/register.interfaces';
import {
  RegisterDto,
  registerSchema,
} from '@/app/features/auth/register/dto/register.schemas';
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller({
  path: 'auth',
})
export class RegisterController {
  constructor(private readonly registerService: RegisterService) {}

  @Post('register')
  register(
    @Body({ schema: registerSchema }) registerDto: RegisterDto,
  ): Promise<IRegisterResponse> {
    return this.registerService.registerUser(registerDto);
  }
}
