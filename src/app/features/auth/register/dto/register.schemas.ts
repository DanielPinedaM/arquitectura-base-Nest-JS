import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .check(z.email('el correo es inválido'))
    .meta({ description: 'correo electrónico del usuario' }),

  username: z.string().meta({ description: 'Nombre de usuario' }),

  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .meta({ description: 'Contraseña del usuario' }),
});

export type RegisterDto = z.infer<typeof registerSchema>;
