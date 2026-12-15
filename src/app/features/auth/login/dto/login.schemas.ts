import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ error: 'Correo es obligatorio' })
    .min(1, 'Correo es obligatorio')
    .pipe(z.email('Correo invalido')),

  password: z
    .string({ error: 'Contraseña es obligatoria' })
    .min(1, 'Contraseña es obligatoria'),
});

export type LoginDto = z.infer<typeof loginSchema>;
