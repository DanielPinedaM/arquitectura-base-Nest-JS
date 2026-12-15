/**
respuesta del logout, que solo confirma el cierre de sesion porque la cookie del
token ya se limpio en la response */
export interface ILogoutResponse {
  message: string;
}
