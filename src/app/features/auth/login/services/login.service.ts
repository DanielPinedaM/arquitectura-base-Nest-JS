import {
  IJwtPayload,
  ILoginResponse,
} from '@/app/features/auth/login/data-types/interface/login.interfaces';
import { Users } from '@/app/features/auth/entities/users.entity';
import { CredentialsService } from '@/app/features/auth/services/credentials.service';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { ENV_VARS } from 'environments/data-types/enum/environment.enum';
import { EnvironmentVariables } from 'environments/dto/environment.schemas';
import type { Response } from 'express';
import { Repository } from 'typeorm';

/** contraseña segura, minimo un caracter y debe contener un caracter especial, un numero, una mayuscula y una minuscula */
const SECURE_PASSWORD_REGEX =
  /^(?=.*[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])(?=.*[0-9])(?=.*[A-ZÁÉÍÓÚÜÑ])(?=.*[a-záéíóúüñ]).+$/;

@Injectable()
export class LoginService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly credentialsService: CredentialsService,
    private readonly env: ConfigService<EnvironmentVariables>,

    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
  ) {}

  generateToken(data: IJwtPayload): string {
    const token: IJwtPayload = {
      id: data?.id,
      email: data?.email,
      username: data?.username,
    };

    return this.jwtService.sign(token);
  }

  async login(
    encryptedEmail: string,
    encryptedPassword: string,
    response: Response,
  ): Promise<ILoginResponse> {
    const { decryptedEmail, decryptedPassword } =
      await this.credentialsService.decryptCredentials(
        encryptedEmail,
        encryptedPassword,
      );

    // usuario NO registrado
    const foundUser: Users | null = await this.usersRepository.findOne({
      where: { email: decryptedEmail },
    });
    if (!foundUser)
      throw new UnauthorizedException('usuario o correo inválidos');

    // contraseña incorrecta
    if (!SECURE_PASSWORD_REGEX.test(decryptedPassword))
      throw new UnauthorizedException('usuario o correo inválidos');
    const isPasswordValid: boolean = await bcrypt.compare(
      decryptedPassword,
      foundUser.password,
    );
    if (!isPasswordValid)
      throw new UnauthorizedException('usuario o correo inválidos');

    const token = this.generateToken(foundUser);

    response.cookie('token', token, {
      httpOnly: true,
      secure: this.env.get(ENV_VARS.NODE_ENV) === 'production',
      sameSite:
        this.env.get(ENV_VARS.NODE_ENV) === 'production' ? 'strict' : 'lax',
      maxAge: 1000 * 60 * 60,
    });

    const { id, password, creationDate, ...rest } = foundUser;
    const data = { ...rest };

    return { message: 'inicio de sesión exitoso', data };
  }
}
