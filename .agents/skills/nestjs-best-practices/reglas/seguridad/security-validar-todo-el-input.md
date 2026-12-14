---
title: Valida todo el input con DTOs y pipes
impact: HIGH
impactDescription: Primera línea de defensa contra los ataques
tags: security, validation, dto, pipes
---

## Valida todo el input con DTOs y pipes

Valida siempre los datos entrantes usando schemas de zod pasados en la opción `schema` de `@Body()`, `@Query()` y `@Param()`, DTOs tipados con `z.infer` y el `StandardSchemaValidationPipe` global de Nest.js. Nunca confíes en el input del usuario. Valida todos los bodies de las peticiones, los query parameters y los route parameters antes de procesarlos.

**Incorrecto (confiar en el input en bruto sin validación):**

```typescript
// Confía en el input en bruto sin validación
@Controller('users')
export class UsersController {
  @Post()
  create(@Body() body: any) {
    // body podría contener cualquier cosa - SQL injection, XSS, etc.
    return this.usersService.create(body);
  }

  @Get()
  findAll(@Query() query: any) {
    // query.limit podría ser "'; DROP TABLE users; --"
    return this.usersService.findAll(query.limit);
  }
}

// DTOs sin un schema de zod
export class CreateUserDto {
  name: string;    // Sin validación
  email: string;   // Podría ser "not-an-email"
  age: number;     // Podría ser "abc" o -999
}
```

**Correcto (DTOs validados con un StandardSchemaValidationPipe global):**

```typescript
// Habilita StandardSchemaValidationPipe globalmente en main.ts
import { StandardSchemaValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Valida cada parámetro que declara un schema de zod y le entrega al handler
  // el valor que produce el schema (coerciones, valores por defecto y transformaciones)
  app.useGlobalPipes(new StandardSchemaValidationPipe());

  await app.listen(3000);
}

// Crea schemas bien validados y tipa los DTOs con z.infer
import { z } from 'zod';

// z.object() elimina las propiedades desconocidas, z.strictObject() lanza una excepción ante ellas
export const createUserSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),

  email: z.string().trim().toLowerCase().check(z.email()),

  age: z.coerce.number().int().min(0).max(150),

  password: z
    .string()
    .min(8)
    .max(100)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message: 'Password must contain uppercase, lowercase, and number',
    }),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

// DTO de query con valores por defecto y transformación
export const findUsersQuerySchema = z.object({
  search: z.string().max(100).optional(),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  offset: z.coerce.number().int().min(0).default(0),
});

export type FindUsersQueryDto = z.infer<typeof findUsersQuerySchema>;

// Validación de parámetros
export const userIdParamSchema = z.object({
  id: z.uuidv4(),
});

export type UserIdParamDto = z.infer<typeof userIdParamSchema>;

// Cada decorador recibe su schema en la opción schema: sin ella, el pipe no valida el parámetro
@Controller('users')
export class UsersController {
  @Post()
  create(@Body({ schema: createUserSchema }) dto: CreateUserDto): Promise<User> {
    // Se garantiza que dto es válido
    return this.usersService.create(dto);
  }

  @Get()
  findAll(@Query({ schema: findUsersQuerySchema }) query: FindUsersQueryDto): Promise<User[]> {
    // query.limit es un número, query.search está sanitizado
    return this.usersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param({ schema: userIdParamSchema }) params: UserIdParamDto): Promise<User> {
    // params.id es un UUID válido
    return this.usersService.findById(params.id);
  }
}
```

Referencia: [NestJS Validation](https://docs.nestjs.com/application/validation)
