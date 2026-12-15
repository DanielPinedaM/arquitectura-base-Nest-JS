import { LoginService } from '@/app/features/auth/login/services/login.service';
import { ILoginResponse } from '@/app/features/auth/login/data-types/interface/login.interfaces';
import {
  LoginDto,
  loginSchema,
} from '@/app/features/auth/login/dto/login.schemas';
import { Body, Controller, Post, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';

@ApiTags('Auth')
@Controller({
  path: 'auth',
})
export class LoginController {
  constructor(private readonly loginService: LoginService) {}

  @ApiOperation({ summary: 'iniciar sesión' })
  @Post('login')
  login(
    @Body({ schema: loginSchema }) loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ILoginResponse> {
    return this.loginService.login(loginDto.email, loginDto.password, response);
  }
}
