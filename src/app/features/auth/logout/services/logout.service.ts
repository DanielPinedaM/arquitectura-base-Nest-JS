import { ILogoutResponse } from '@/app/features/auth/logout/data-types/interface/logout.interfaces';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ENV_VARS } from 'environments/data-types/enum/environment.enum';
import { EnvironmentVariables } from 'environments/dto/environment.schemas';
import type { Response } from 'express';

@Injectable()
export class LogoutService {
  constructor(private readonly env: ConfigService<EnvironmentVariables>) {}

  async logout(response: Response): Promise<ILogoutResponse> {
    response.clearCookie('token', {
      httpOnly: true,
      secure: this.env.get(ENV_VARS.NODE_ENV) === 'production',
      sameSite:
        this.env.get(ENV_VARS.NODE_ENV) === 'production' ? 'strict' : 'lax',
    });

    return {
      message: 'cierre de sesión exitoso',
    };
  }
}
