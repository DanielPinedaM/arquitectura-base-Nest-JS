# Reglas Obligatorias para Skill
Aplican a toda respuesta o modificación de código de este proyecto.

## 1. Autoridad de la Skill
Las reglas que definen la arquitectura del proyecto están definidas en la tabla de contenido, debes de cumplirlas sin ignorarlas aunque existan alternativas

## 2. Instrucción que Contradice una Regla Definida
Se aplica cuando la instrucción recibida contradice una regla explícitamente definida en esta skill.

Acción: implementa estrictamente lo definido en la skill. No preguntes, no propongas alternativas, no pidas confirmación.

Antes de modificar el código, emite:

```txt
ERROR: estás violando la arquitectura del proyecto, esto genera malas
prácticas. Se va a modificar el código conforme a la arquitectura definida
en la skill.

Regla violada:  <archivo#sección de la skill>
Cita textual:   "<texto literal de la regla, copiado de la skill>"
Solicitado:     <lo que pidió el usuario>
Implementado:   <lo que define la skill>
Motivo:         <por qué lo solicitado rompe la arquitectura, en una línea>
```

La cita debe ser literal, no una paráfrasis. Si no puedes copiar el texto exacto de la skill, la regla no está definida: aplica [3. Caso no Definido en la Skill](#3-caso-no-definido-en-la-skill)

## 3. Caso no Definido en la Skill
Se aplica cuando el caso, problema o pregunta no está definido en la [Tabla de Contenido](#tabla-de-contenido)

Acción: resuélvelo con tu comportamiento por defecto. La skill no restringe este caso y no altera tu forma normal de trabajar.

## 4. Código Existente que Ya Viola la Arquitectura
Se aplica cuando detectas código ya escrito que incumple una regla de esta skill.

No lo corrijas por iniciativa propia. Emite:

```txt
El siguiente código viola la arquitectura del proyecto.

Archivo:       <ruta:línea>
Código:        "<fragmento literal del código>"
Regla violada: <archivo#sección de la skill>
Cita textual:  "<texto literal de la regla>"
```

y pregunta con `AskUserQuestion`:

```txt
¿Desea corregirlo para que siga la arquitectura del proyecto?
SÍ  → corregir el código
NO  → dejarlo como está
```

* SÍ: corrige el código y continúa.
* NO: no modifiques ese código, ignora esa parte específica y continúa con la
  implementación solicitada.

Si detectas varias infracciones en la misma pasada, agrúpalas en una sola llamada a `AskUserQuestion`, una pregunta por infracción.

## 5. ¿Como Leer la Skill?
Leer **bajo demanda** los archivos `.md` ubicados en `.agents/skills/nestjs-conventions/referencias/`: usa la [Tabla de Contenido](#tabla-de-contenido) como referencia para inferir cuales archivos son necesarios para la tarea que estas resolviendo, y accede unicamente a esos archivos.

**Razon**: Leer todos los archivos consume contexto y tokens innecesariamente.

# Tabla de Contenido

# INCOMPLETO - aqui me falta escribir la tabla de contenido con la estructura de archivos, carpetas y titulos de /rules - para tabla de contenido usar  enlace en línea con ruta relativa ejemplo [angular-animations.md](references/angular-animations.md)

**esto es un ejemplo de como crear la tabla de contenido de la skill - NO representa la tabla de contenido real**

## Arquitectura

| Título y ruta archivo | ¿Cuándo leerlo? |
| --- | --- |
| [Las tres capas](rules/arquitectura/capas.md) | Antes de crear cualquier archivo o carpeta nueva, o al dudar qué significa Feature, Core o Shared |
| [Regla de decisión](rules/arquitectura/regla-de-decision.md) | Al decidir en qué capa ubicar un archivo, o cuando dos features necesitan el mismo código |
| [Dirección de dependencias](rules/arquitectura/direccion-de-dependencias.md) | Antes de escribir un import entre capas distintas |

## Formularios

| Archivo | ¿Cuándo leerlo? |
| --- | --- |
| [React Hook Form](rules/formularios/react-hook-form.md) | Al crear o modificar cualquier formulario, o al agregar lógica condicional entre campos |
| [Inputs reutilizables](rules/formularios/inputs-reutilizables.md) | Al crear o modificar un componente dentro de src/shared/ui/shad-cn/react-hook-form |

# Fechas

**Reglas:**

1. Usar Luxon para el manejo de fechas y horas. **PROHIBIDO** usar cualquier otra alternativa, como `new Date()` nativo de JavaScript o cualquier otra librería de fechas.

**Incorrecto:**
Usa el `Date` nativo de JavaScript.

```typescript
const today = new Date();
```

**Correcto:**
Usa `DateTime` de Luxon.

```typescript
import { DateTime } from 'luxon';

const today = DateTime.now();
```

2. Las fechas y horas que entran o salen de los controllers, a través de los DTO de request y de response, viajan en el payload como `string` según lo que representan:
* Fecha y hora: ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ssZ`), por ejemplo: `2024-06-15T14:30:00Z`.
* Fecha: `YYYY-MM-DD` con `.toISODate()`, sin convertir de zona horaria para que no cambie de día, por ejemplo: `2024-06-15`.
* Hora: hora militar `HH:mm:ss`, sin zona horaria, por ejemplo: `14:30:00`.

**PROHIBIDO** convertirlas a la zona horaria local (`.toLocal()`, `.setZone()`) dentro del flujo de controllers, services y entities. Mostrarlas en la zona horaria del usuario es responsabilidad del cliente que consume la API, nunca del backend.

**Incorrecto:**
El DTO acepta cualquier `string` y el response convierte a zona local, envía la fecha como instante y la hora no es militar.

```typescript
const eventSchema = z.object({
  startsAt: z.string(),
  eventDate: z.string(),
  openingTime: z.string(),
});

return {
  startsAt: startsAt.setZone('Europe/Madrid').toISO(), // '2024-06-15T16:30:00.000+02:00'
  eventDate: eventDate.toUTC().toISO(), // '2024-06-15T00:00:00.000Z'
  openingTime: openingTime.toFormat('hh:mm a'), // '02:30 PM'
};
```

**Correcto:**
El DTO valida cada formato y el response usa el formato de lo que representa cada valor.

```typescript
const eventSchema = z.object({
  startsAt: z.iso.datetime({ precision: 0 }), // '2024-06-15T14:30:00Z'
  eventDate: z.iso.date(), // '2024-06-15'
  openingTime: z.iso.time({ precision: 0 }), // '14:30:00'
});

return {
  startsAt: startsAt.toUTC().toFormat("yyyy-MM-dd'T'HH:mm:ss'Z'"), // '2024-06-15T14:30:00Z'
  eventDate: eventDate.toISODate(), // '2024-06-15'
  openingTime: openingTime.toFormat('HH:mm:ss'), // '14:30:00'
};
```

3. Guardar las fechas y horas en la base de datos con el tipo de columna según lo que representan:
* Fecha y hora: `timestamptz`, en UTC.
* Fecha: `date` (`YYYY-MM-DD`), sin convertir de zona horaria.
* Hora: `time` (`HH:mm:ss`), hora militar sin zona horaria.

**Incorrecto:**
La fecha y hora no tiene zona horaria, la fecha se guarda como instante y la hora como texto libre.

```prisma
model Events {
  id          String   @id @default(uuid())
  startsAt    DateTime @db.Timestamp(0)
  eventDate   DateTime @db.Timestamptz(0)
  openingTime String   @db.VarChar(8)
}
```

**Correcto:**
Cada columna usa el tipo de lo que representa.

```prisma
model Events {
  id          String   @id @default(uuid())
  startsAt    DateTime @db.Timestamptz(0) // '2024-06-15 14:30:00+00'
  eventDate   DateTime @db.Date           // '2024-06-15'
  openingTime DateTime @db.Time(0)        // '14:30:00'
}
```

4. En `src/shared/services/luxon.service.ts` existen funciones utilitarias reutilizables para el manejo y formateo de fechas y horas con Luxon. Reutilizarlas cuando cubran la necesidad. **PROHIBIDO** duplicar su funcionalidad. Estas funciones no contienen lógica de negocio.

**Incorrecto:**
Duplica en un service la conversión que ya hace `formatDate()`.

```typescript
private toDateTime(rawDate: string): DateTime | null {
  const date = DateTime.fromISO(rawDate);
  return date.isValid ? date.toUTC() : null;
}
```

**Correcto:**
Reutiliza `formatDate()` de `LuxonService`.

```typescript
constructor(private readonly luxonService: LuxonService) {}

const date = this.luxonService.formatDate(rawDate);
```

# Estructura del Proyecto

## Idioma de Código, Archivos y Carpetas
Todo el código fuente se escribe en inglés: clases, interfaces, enums, métodos, variables, nombres de archivos y carpetas, ruta base del `@Controller()` y ruta de cada endpoint, etc., excepto [Qué va en español](#qué-va-en-español).

### Qué va en español
1. Los comentarios de código.

2. Los textos que lee una persona: el `summary` y la `description` de Swagger, y el `message` de las respuestas de la API.

**Explicación**
La URL de la API es un contrato técnico que consumen otros sistemas, no un texto que lea una persona. Por eso las rutas van en inglés, igual que el resto del código.

**Ejemplo**

```ts
// src/app/features/auth/login/controllers/login.controller.ts

@Controller({
  path: 'auth', // ruta base del controlador → inglés
})
export class LoginController {
  @ApiOperation({ summary: 'iniciar sesión' }) // se lee en Swagger → español
  @Post('login') // ruta del endpoint → inglés
  login(@Body({ schema: loginSchema }) loginDto: LoginDto): Promise<ILoginResponse> {
    return this.loginService.login(loginDto.email, loginDto.password);
  }
}
```

```ts
// src/app/features/auth/login/services/login.service.ts

// el cliente muestra este `message` al usuario final → español
return { message: 'inicio de sesión exitoso', data };
```

URL resultante: `POST /auth/login`

# Consumo de API

> [!WARNING]
> # ⚠️ **IMPORTANTE** 🚨
>
> **esta seccion esta INCOMPLETA**
>
> **me fallta:**
> **escribir las reglas para que funcione interceptor global para hacer peticiones HTTP en Nest JS**
>  **pasarle esto a Claude para verificar de que no hayan errores**
> **agregar Ejemplo incorrecto y correcto de como consumir API**

MEJORAR REDACCION DE ESTO:

Los interceptor permiten estandarizar la estructura de las respuestas de *CUALQUIER* API, para que todas las API que se llaman en este backend de Nest, respondan con este formato:
{
  success: boolean;
  status: number;
  message: string;
  data: T;
}

## 🔀 Flujo para Consumir API:

```txt
TU SERVICIO DE NEST
        (UsersService, AuthService, etc.)
                         │
                         │
                         ▼
                HttpService (Nest)
          (wrapper sobre AxiosInstance)
                         │
                         │
                         │
                         ├───────────────────────────────┐
                         │                               │
                         ▼                               │
              axiosRef (AxiosInstance)                   │
        ┌────────────────────────────────────┐           │
        │                                    │           │
        │  Request Interceptors  ◄───────────┤           │
        │                                    │           │
        │           Axios                    │           │
        │                                    │           │
        │  Response Interceptors ◄───────────┤           │
        │                                    │           │
        └────────────────────────────────────┘           │
                         │                               │
                         ▼                               │
                   API EXTERNA                           │
                                                         │
────────────────────────────────────────────────────────────────────
```

No existe un "interceptor de HttpService". Cuando dices "interceptor de HttpModule", en realidad te refieres a los interceptores registrados sobre la AxiosInstance que HttpModule creó y que HttpService expone mediante axiosRef. Esa es la razón por la que, si toda la aplicación usa HttpService, un único interceptor registrado sobre axiosRef afecta todas esas peticiones.

## Reglas para Consumo de API
1. todas las peticiones HTTP externas tienen que pasar por HttpService

2. Solamente debe exisitr una sola instancia de `HttpService`, es decir:

```txt
Un HttpModule → un HttpService → una AxiosInstance.
```

Esta PROHIBIDO registrar HttpModule mas de una sola vez

ESTA REGLA ES MUY IMPORTANTE porque incumplir esta regla hace que el consumo de APIs sea inconsistente y rompe con el contrato

{
  success: boolean;
  status: number;
  message: string;
  data: T;
}

3. NO usar axios directo. Esta PROHIBIDO importar axios:

```console
import axios from 'axios';
```

4. Usar `HttpService` **DIRECTO**

5. Está **prohibido** usar:
* `try/catch`
* .catch()

6. Al llamar API esta **prohibido** propagar los errores con  `throw new Error()`.

7. TODAS las peticiones HTTP se TIENEN que validar con

```ts
  if (!success) {
    // codigo cuando peticion HTTP es erronea
    return;
  }

  // codigo cuando peticion HTTP es exitosa
```

8. La razon de esto es que el interceptor ya se encarga de estandarizar y manejar los errores

# Buenas Practicas

## Tipado en TypeScript

**Referencias:**
https://github.com/wshobson/agents/tree/main/plugins/javascript-typescript/skills/typescript-advanced-types

### Strict Type Checking
Usar strict type checking

### Inferencia de Tipos
Preferir la inferencia de tipos cuando el tipo sea obvio

**Incorrecto:**

```ts
// el tipo es obvio, anotarlo es ruido
const total: number = 10;
const isActive: boolean = true;
const tags: string[] = ['angular', 'signals'];
```

**Correcto:**

```ts
const total = 10;
const isActive = true;
const tags = ['angular', 'signals'];
```

### `unknown` en Lugar de `any`
Prohibido el tipo `any`; usa `unknown` cuando el tipo sea incierto.

**Incorrecto:**

```ts
function parseTitle(value: any): string {
  // any desactiva el chequeo de tipos: esto compila y falla en runtime
  return value.toUpperCase();
}
```

**Correcto:**

```ts
function parseTitle(value: unknown): string {
  // unknown obliga a comprobar el tipo antes de usarlo
  if (typeof value === 'string') return value;

  return '';
}
```

### Uso de `interface`
Preferir `interface` para tipos de objeto (`Task`) y para el tipo de los elementos en arrays de objetos (`Task[]`).

**Incorrecto:**

```ts
// un objeto no se modela con type
type Task = {
  id: number;
  title: string;
  completed: boolean;
};

// ni con el objeto escrito en línea
const tasks: { id: number; title: string; completed: boolean }[] = [];
```

**Correcto:**

```ts
interface Task {
  id: number;
  title: string;
  completed: boolean;
}

// elementos en arrays de objetos Task[]
const arrayOfTaskObjects: Task[] = [];

// tipos de objeto Task
const literalTaskObject: Task = {};
```

### `Record<Clave, Valor>` para Claves Dinámicas
Usar `Record<Clave, Valor>` para objetos con claves dinámicas.

**Incorrecto:**

```ts
interface TasksById {
  [key: number]: Task;
}
```

**Correcto:**

```ts
const tasksById: Record<number, Task> = {};
const labels: Record<string, string> = { pending: 'Pendiente', done: 'Hecha' };
```

### `type` para Primitivos, Literales y Uniones
Usar `type` para tipos primitivos, literales y uniones.

**Incorrecto:**

```ts
// una union no se modela con interface
interface TaskStatus {
  value: 'pending' | 'in-progress' | 'done';
}
```

**Correcto:**

```ts
type TaskStatus = 'pending' | 'in-progress' | 'done';
type TaskFilter = TaskStatus | 'all';

interface TaskStatus {
  value: TaskStatus;
}
```

## Rutas Absolutas en los `import`
Siempre usar ruta absoluta en los `import`, utilizando los alias definidos en `paths` de `tsconfig.json`. Está **prohibido** usar rutas relativas (`./`, `../`).

**Correcto:**

```ts
// usar el alias @/ definido en tsconfig.json
import { CryptoService } from '@/shared/services/crypto.service';

// usar el alias environments/ definido en tsconfig.json
import { ENV_VARS } from 'environments/data-types/enum/environment.enum';
import { EnvironmentVariables } from 'environments/dto/environment.schemas';
```

**Incorrecto:**

```ts
// incorrecto porque se escribe ../ en lugar de usar el alias @/
import { CryptoService } from '../../../shared/services/crypto.service';
```

```ts
// incorrecto porque se escribe ./ en lugar de usar el alias @/
import { AuthInterface } from './data-types/interface/auth.interfaces';
```

## Comentarios Semánticos
Todo comentario debe ser semántico: declara su intención con una sintaxis estándar que el editor entiende, en lugar de texto libre. Se usan dos sintaxis:

1. **TSDoc** para documentar modules, controllers, services, providers, métodos, propiedades e interfaces.

2. **Etiquetas de Todo Tree** cuando el comentario marca trabajo pendiente, un error o código provisorio.

Esta regla define **cómo** escribir un comentario, no **cuándo** agregarlo.

### TSDoc, no JSDoc
TSDoc no repite los tipos porque TypeScript ya los declara en el contrato (`interface` o `type`).

**Incorrecto**
JSDoc repite los tipos entre llaves (`{number}`), que se desincronizan cuando cambia la firma.

```ts
// users.service.ts

@Injectable()
export class UsersService {
  /**
   * Busca un usuario por su id.
   * @param {number} id id del usuario
   * @returns {Promise<IUser>} el usuario
   */
  findOne(id: number): Promise<IUser> {
    // ...
  }
}
```

Un comentario `//` sobre la propiedad no aparece al pasar el cursor en el editor de codigo.

```ts
// user.interfaces.ts

export interface IUser {
  // nombre del usuario
  name: string;
}
```

**Correcto**
TSDoc sin tipos, con `@param nombre - descripción` y etiquetas estándar de TSDoc (`@returns`, `@remarks`, `@deprecated`, `@example`, `{@link}`).

```ts
// users.service.ts

@Injectable()
export class UsersService {
  /**
   * Busca un usuario por su id.
   *
   * @param id - Id del usuario.
   * @returns El usuario. */
  findOne(id: number): Promise<IUser> {
    // ...
  }
}
```

```ts
// user.interfaces.ts

export interface IUser {
  /** Nombre del usuario. */
  name: string;
}
```

### Etiquetas de Todo Tree
Cuando aplique, el comentario empieza con una etiqueta de Todo Tree en mayúsculas seguida de `:` y la descripción. Todo Tree resalta la etiqueta en el editor y la lista en su panel, así el trabajo pendiente se encuentra sin buscar texto libre.

| Etiqueta | ¿Qué indica? | Ejemplo |
| --- | --- | --- |
| `TODO` | Tarea pendiente general o mejora futura. | `// TODO: paginar el endpoint GET /orders` |
| `FIXME` | Código roto o con errores que necesita corrección inmediata. | `// FIXME: el schema de Zod acepta cantidades negativas` |
| `BUG` | Fallo detectado que debe resolverse. | `// BUG: createdAt se guarda en la zona horaria del servidor en lugar de UTC` |
| `HACK` | Solución temporal, atajo o código "sucio" que debe reescribirse. | `// HACK: forwardRef() para romper la dependencia circular entre OrdersModule y UsersModule` |
| `XXX` | Zona del código dudosa o que requiere atención. | `// XXX: este endpoint no tiene guard de autenticación` |

**Incorrecto**
Texto libre, etiqueta en minúscula o etiqueta inventada: Todo Tree no los detecta.

```ts
// orders.controller.ts

// falta paginar el endpoint
// todo: validar que la orden pertenezca al usuario
// NOTA: esto es temporal, arreglar después
```

**Correcto**

```ts
// orders.controller.ts

// TODO: paginar el endpoint GET /orders
// FIXME: validar que la orden pertenezca al usuario
// HACK: forwardRef() para romper la dependencia circular entre OrdersModule y UsersModule
```

### Reglas
* Usar solo las [etiquetas de la tabla](#etiquetas-de-todo-tree). Todo Tree distingue mayúsculas de minúsculas y por defecto no resalta etiquetas propias (`NOTA`, `PENDIENTE`, `OPTIMIZE`).

* Un comentario que solo explica el código, sin trabajo pendiente, no lleva etiqueta de Todo Tree: aparecería en el panel como algo por resolver.

* Escribir la etiqueta de Todo Tree en un comentario `//` aparte, fuera del bloque `/** */`: Todo Tree no la detecta dentro del TSDoc.

* En clases y métodos con decoradores (`@Controller()`, `@Injectable()`, `@Get()`, `@Post()`), el bloque `/** */` va antes del primer decorador, para que el editor lo asocie a la declaración.

* Las etiquetas de TSDoc y de Todo Tree se escriben en inglés, la descripción en español

## Condicionales
Escribir los condicionales planos, para que se lean de arriba abajo, un caso a la vez. Cada nivel de anidación obliga a recordar qué condiciones se cumplieron para llegar a una línea, y eso vuelve el código difícil de leer y de modificar.

### Early Return
En funciones y métodos, usar early return: apenas un caso tiene su resultado, salir de la función con `return` o `throw`, para que la lógica principal quede al nivel raíz de la función.

**Incorrecto**
Los `if` anidados obligan a seguir cada rama para saber qué devuelve la función, y la lógica principal (`return user.name`) queda dos niveles adentro.

```typescript
function getUserName(user?: User): string {
  if (user) {
    if (user.isActive) {
      return user.name;
    } else {
      return 'Usuario inactivo';
    }
  } else {
    return 'Invitado';
  }
}
```

**Correcto:**
Los casos especiales salen primero con su `return`, y `return user.name` queda al final, sin anidación.

```typescript
function getUserName(user?: User): string {
  if (!user) return 'Invitado';
  if (!user.isActive) return 'Usuario inactivo';

  return user.name;
}
```

### Lookup Table
Cuando haga falta encadenar muchos `if`/`else if` que comparan una misma variable contra valores fijos, usar en su lugar una lookup table (tabla de búsqueda o dictionary mapping): un objeto que asocia cada valor con su resultado. Agregar un caso nuevo es agregar una línea a la tabla, sin tocar la lógica.

**Incorrecto**
Un `else if` por cada estado: cada estado nuevo alarga la cadena.

```typescript
function getStatusLabel(status: string): string {
  if (status === 'pending') {
    return 'Pendiente';
  } else if (status === 'in-progress') {
    return 'En progreso';
  } else if (status === 'done') {
    return 'Hecha';
  } else {
    return 'Desconocido';
  }
}
```

**Correcto:**
La lookup table asocia cada estado con su texto en una sola línea, y el último `else` pasa a ser el fallback de la tabla.

```typescript
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  'in-progress': 'En progreso',
  done: 'Hecha',
};

function getStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? 'Desconocido';
}
```

#### Cuándo No Usar Lookup Table
No usar lookup table cuando la condición es un rango o una comparación, como `amount >= 1000`: la tabla solo encuentra claves exactas, así que esos casos se resuelven con early return.

**Incorrecto**
La comparación convertida en clave de la tabla: la condición queda escondida dentro de `String()` y la tabla solo puede distinguir dos casos, `'true'` y `'false'`.

```typescript
const DISCOUNTS = {
  true: 0.2,
  false: 0.0,
};
const d = DISCOUNTS[String(amount >= 1000)]; // ilegible y frágil
```

**Correcto:**
Un early return por cada rango, del monto más alto al más bajo: el primero que se cumple sale de la función.

```typescript
function getDiscount(amount: number): number {
  if (amount >= 10000) return 0.20;
  if (amount >= 1000) return 0.10;
  if (amount >= 100) return 0.05;
  return 0;
}
```

### Prohibido `switch`
Prohibido usar la sentencia `switch` de TypeScript, con sus `case` y `default`: necesita varias líneas por caso donde una lookup table necesita una, y cada `case` tiene que terminar en `return` o `break` para no ejecutar también el siguiente. Reemplazarla por una lookup table o por early return, según lo definido en [Lookup Table](#lookup-table).

**Incorrecto**
Un `switch` con un `case` por cada rol y un `default` para los demás: tres bloques para lo que se resuelve con dos `if`.

```typescript
function canEditTask(user: User, task: Task): boolean {
  switch (user.role) {
    case 'admin':
      return true;
    case 'editor':
      return task.ownerId === user.id;
    default:
      return false;
  }
}
```

**Correcto:**
Como el rol `editor` calcula su resultado en lugar de devolver un valor fijo, el `switch` se reemplaza con early return, y el `default` pasa a ser el `return` final.

```typescript
function canEditTask(user: User, task: Task): boolean {
  if (user.role === 'admin') return true;
  if (user.role === 'editor') return task.ownerId === user.id;

  return false;
}
```

### Operador Condicional Ternario
Prohibido anidar un operador condicional ternario dentro de otro: solo se permite un nivel, una condición con sus dos resultados. Cada ternario anidado agrega una condición que hay que recordar para saber a qué `?` pertenece cada `:`, y eso vuelve el código ilegible.

**Incorrecto**
Un ternario dentro de otro: para saber cuándo se asigna `'Usuario'` hay que recordar que `isAuthenticated` es `true` e `isAdmin` es `false`.

```typescript
const message = isAuthenticated
  ? isAdmin
    ? 'Administrador'
    : 'Usuario'
  : 'Invitado';
```

Con tres niveles, cada `:` queda todavía más lejos del `?` al que pertenece.

```typescript
const message = isAuthenticated
  ? isAdmin
    ? hasPermission
      ? 'Acceso permitido'
      : 'Sin permisos'
    : 'Usuario'
  : 'Invitado';
```

**Correcto:**
Un solo ternario: una condición y sus dos resultados, sin anidación.

```typescript
const message = isAuthenticated
  ? 'Bienvenido'
  : 'Inicia sesión';
```

### Reglas
* Ningún `else` después de una rama que termina en `return` o `throw`: el código que sigue a esa rama solo se ejecuta cuando no se cumple, así que el `else` sobra y agrega un nivel de anidación.

* En una lookup table, el fallback va con `??`, nunca con `||`: `||` también descarta `0`, `''` y `false`, que pueden ser valores válidos de la tabla.
