/** NOMBRES DE LAS VARIABLES DE ENTORNO */
export enum ENV_VARS {
  // #region configurar Nest JS
  NODE_ENV = 'NODE_ENV',
  PORT = 'PORT',
  SHOW_LOGS = 'SHOW_LOGS',
  // #endregion configurar Nest JS

  // #region JWT
  JWT_SECRET_KEY = 'JWT_SECRET_KEY',
  // #endregion JWT

  // #region encriptar y desencriptar texto
  CRYPTO_SECRET_KEY = 'CRYPTO_SECRET_KEY',
  CRYPTO_IV = 'CRYPTO_IV',
  // #endregion encriptar y desencriptar texto

  // #region conexion a la base de datos
  DB_TYPE = 'DB_TYPE',
  DB_HOST = 'DB_HOST',
  DB_PORT = 'DB_PORT',
  DB_USERNAME = 'DB_USERNAME',
  DB_PASSWORD = 'DB_PASSWORD',
  DB_NAME = 'DB_NAME',
  DB_SCHEMA = 'DB_SCHEMA',
  DB_SSL = 'DB_SSL',
  DB_SYNCHRONIZE = 'DB_SYNCHRONIZE',
  DB_AUTO_LOAD_ENTITIES = 'DB_AUTO_LOAD_ENTITIES',
  DB_RETRY_ATTEMPTS = 'DB_RETRY_ATTEMPTS',
  DB_RETRY_DELAY = 'DB_RETRY_DELAY',
  // #endregion conexion a la base de datos
}
