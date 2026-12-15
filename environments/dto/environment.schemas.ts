import { z } from 'zod';

/** AES-128-CBC exige que la llave y el vector midan exactamente 16 bytes */
const AES_KEY_LENGTH: number = 16;

const envString = z.string().trim().min(1, 'debe tener al menos 1 carácter');

const envNumber = z.coerce.number();

const toBoolean = (value: unknown): boolean =>
  String(value).trim().toLowerCase() === 'true';

const envBoolean = z.preprocess(
  (value) => (value === undefined ? value : toBoolean(value)),
  z.boolean(),
);

/* *******************************
 * TIPAR LAS VARIABLES DE ENTORNO *
 * ******************************** */
export const environmentSchema = z.object({
  // #region configurar Nest JS
  NODE_ENV: z.enum(['localhost', 'production', 'test']),

  PORT: envNumber,

  SHOW_LOGS: envBoolean,
  // #endregion configurar Nest JS

  // #region JWT
  JWT_SECRET_KEY: envString,
  // #endregion JWT

  // #region encriptar y desencriptar texto
  CRYPTO_SECRET_KEY: z
    .string()
    .length(
      AES_KEY_LENGTH,
      `CRYPTO_SECRET_KEY debe tener exactamente ${AES_KEY_LENGTH} caracteres porque AES-128-CBC usa una llave de ${AES_KEY_LENGTH} bytes`,
    ),

  CRYPTO_IV: z
    .string()
    .length(
      AES_KEY_LENGTH,
      `CRYPTO_IV debe tener exactamente ${AES_KEY_LENGTH} caracteres porque AES-128-CBC usa un vector de inicializacion de ${AES_KEY_LENGTH} bytes`,
    ),
  // #endregion encriptar y desencriptar texto

  // #region conexion a la base de datos
  DB_TYPE: envString,

  DB_HOST: envString,

  DB_PORT: envNumber,

  DB_USERNAME: envString,

  DB_PASSWORD: envString,

  DB_NAME: envString,

  DB_SCHEMA: envString,

  DB_SSL: envBoolean,

  DB_SYNCHRONIZE: envBoolean,

  DB_AUTO_LOAD_ENTITIES: envBoolean,

  DB_RETRY_ATTEMPTS: envNumber,

  DB_RETRY_DELAY: envNumber,
  // #endregion conexion a la base de datos
});

export type EnvironmentVariables = z.infer<typeof environmentSchema>;

export const ENV_VARS = environmentSchema.keyof().enum;
export type ENV_VARS = keyof typeof ENV_VARS;
