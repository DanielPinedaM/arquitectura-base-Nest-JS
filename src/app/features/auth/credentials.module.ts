import { CredentialsService } from '@/app/features/auth/services/credentials.service';
import { CryptoModule } from '@/shared/services/crypto.module';
import { Module } from '@nestjs/common';

/**
 * la feature de auth se apoya en CryptoModule para desencriptar las
 * credenciales. la dependencia se declara aqui, no se resuelve por @Global(). */
@Module({
  imports: [CryptoModule],
  providers: [CredentialsService],
  exports: [CredentialsService],
})
export class CredentialsModule {}
