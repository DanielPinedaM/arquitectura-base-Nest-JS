---
title: Usa DTOs y serialización para las respuestas de la API
impact: MEDIUM
impactDescription: Los DTOs de respuesta evitan la exposición accidental de datos y aseguran la consistencia
tags: api, dto, serialization, standard-schema
---

## Usa DTOs y serialización para las respuestas de la API

Nunca devuelvas objetos de entidad directamente desde los controllers. Usa schemas de Zod de respuesta aplicados con `@SerializeOptions({ schema })` y el `StandardSchemaSerializerInterceptor` de Nest.js para controlar exactamente qué datos se envían a los clientes. Esto evita la exposición accidental de campos sensibles y proporciona un contrato de API estable.

**Incorrecto (devolver entidades directamente o hacer spread manual):**

```typescript
// Devuelve las entidades directamente
@Controller('users')
export class UsersController {
  @Get(':id')
  async findOne(@Param('id') id: string): Promise<User> {
    return this.usersService.findById(id);
    // Devuelve: { id, email, passwordHash, ssn, internalNotes, ... }
    // ¡Expone datos sensibles!
  }
}

// Spread manual del objeto (propenso a errores)
@Get(':id')
async findOne(@Param('id') id: string) {
  const user = await this.usersService.findById(id);
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    // Es fácil olvidar excluir los campos sensibles
    // Difícil de mantener entre endpoints
  };
}
```

**Correcto (usa la serialización con schemas de Nest.js):**

```typescript
// Habilita la serialización con schemas globalmente
import { StandardSchemaSerializerInterceptor } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(
    new StandardSchemaSerializerInterceptor(app.get(Reflector)),
  );
  await app.listen(3000);
}

// Schema de respuesta con control de la serialización
const userResponseSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
  createdAt: z.date(),
});
// passwordHash, ssn e internalNotes no forman parte del schema, por lo que
// nunca se incluyen en las respuestas. isAdmin sigue estando permitido en los DTOs de petición

// Ahora devolver la entidad es seguro
@Controller('users')
export class UsersController {
  @Get(':id')
  @SerializeOptions({ schema: userResponseSchema })
  async findOne(@Param('id') id: string): Promise<User> {
    return this.usersService.findById(id);
    // Devuelve: { id, email, name, createdAt }
    // Los campos sensibles se excluyen automáticamente
  }
}

// Para estructuras de respuesta diferentes, usa schemas explícitos
const userBaseSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
});

const userSummarySchema = userBaseSchema
  .extend({ posts: z.array(postResponseSchema).optional() })
  .transform(({ posts, ...user }) => ({
    ...user,
    postCount: posts?.length ?? 0,
  }));

const userDetailSchema = userBaseSchema.extend({
  createdAt: z.date(),
  posts: z.array(postResponseSchema),
});

// Controller con schemas explícitos
@Controller('users')
export class UsersController {
  // Cuando el handler devuelve un array, el interceptor aplica el schema a cada
  // elemento: se pasa el schema del elemento, no z.array()
  @Get()
  @SerializeOptions({ schema: userSummarySchema })
  async findAll(): Promise<User[]> {
    return this.usersService.findAll();
  }

  @Get(':id')
  @SerializeOptions({ schema: userDetailSchema })
  async findOne(@Param('id') id: string): Promise<User> {
    // El schema elimina los valores sobrantes
    return this.usersService.findByIdWithPosts(id);
  }
}

// Schemas separados para la serialización condicional
const publicUserSchema = userBaseSchema.pick({ id: true, name: true });

const adminUserSchema = publicUserSchema.extend({
  email: z.email(),
  createdAt: z.date(),
});

const ownerUserSchema = publicUserSchema.extend({
  settings: userSettingsSchema,
});

@Controller('users')
export class UsersController {
  @Get()
  @SerializeOptions({ schema: publicUserSchema })
  async findAllPublic(): Promise<User[]> {
    // Devuelve: { id, name }
  }

  @Get('admin')
  @UseGuards(AdminGuard)
  @SerializeOptions({ schema: adminUserSchema })
  async findAllAdmin(): Promise<User[]> {
    // Devuelve: { id, name, email, createdAt }
  }

  @Get('me')
  @SerializeOptions({ schema: ownerUserSchema })
  async getProfile(@CurrentUser() user: User): Promise<User> {
    // Devuelve: { id, name, settings }
  }
}
```

Referencia: [NestJS Serialization](https://docs.nestjs.com/application/serialization)
