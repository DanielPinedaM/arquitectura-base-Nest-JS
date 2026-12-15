import { IRegisterResponse } from '@/app/features/auth/register/data-types/interface/register.interfaces';
import { RegisterDto } from '@/app/features/auth/register/dto/register.schemas';
import { Users } from '@/app/features/auth/entities/users.entity';
import { CredentialsService } from '@/app/features/auth/services/credentials.service';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';

@Injectable()
export class RegisterService {
  constructor(
    private readonly credentialsService: CredentialsService,

    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
  ) {}

  async registerUser(registerDto: RegisterDto): Promise<IRegisterResponse> {
    const {
      email: encryptedEmail,
      password: encryptedPassword,
      username,
    } = registerDto;

    const { decryptedEmail, decryptedPassword } =
      await this.credentialsService.decryptCredentials(
        encryptedEmail,
        encryptedPassword,
      );

    // Verificar si el email ya existe
    const existingUser: Users | null = await this.usersRepository.findOne({
      where: { email: decryptedEmail },
    });
    if (existingUser)
      throw new ConflictException('el correo ya está registrado');

    const hashedPassword: string = await bcrypt.hash(decryptedPassword, 10);

    const newUser: Users = this.usersRepository.create({
      email: decryptedEmail,
      username,
      password: hashedPassword,
    });

    await this.usersRepository.save(newUser);

    return {
      message: 'usuario registrado exitosamente',
    };
  }
}
