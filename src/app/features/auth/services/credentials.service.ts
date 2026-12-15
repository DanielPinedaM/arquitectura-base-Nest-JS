import { IDecryptedCredentials } from '@/app/features/auth/data-types/interface/auth.interfaces';
import { CryptoService } from '@/shared/services/crypto.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class CredentialsService {
  constructor(private readonly cryptoService: CryptoService) {}

  async decryptCredentials(
    encryptedEmail: string,
    encryptedPassword: string,
  ): Promise<IDecryptedCredentials> {
    const [decryptedEmail, decryptedPassword] = await Promise.all([
      this.cryptoService.decrypt(encryptedEmail),
      this.cryptoService.decrypt(encryptedPassword),
    ]);

    return { decryptedEmail, decryptedPassword };
  }
}
