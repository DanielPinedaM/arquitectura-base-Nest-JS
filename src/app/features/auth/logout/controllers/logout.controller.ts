import { LogoutService } from '@/app/features/auth/logout/services/logout.service';
import { ILogoutResponse } from '@/app/features/auth/logout/data-types/interface/logout.interfaces';
import { AuthGuard } from '@/shared/guard/auth.guard';
import { Controller, Post, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';

@ApiTags('Auth')
@Controller({
  path: 'auth',
})
export class LogoutController {
  constructor(private readonly logoutService: LogoutService) {}

  @ApiOperation({ summary: 'cerrar sesión' })
  @UseGuards(AuthGuard)
  @Post('logout')
  logout(@Res() response: Response): Promise<ILogoutResponse> {
    return this.logoutService.logout(response);
  }
}
