/** Traduce códigos de error de Supabase Auth a mensajes en español. */
export function mensajeErrorAuth(codigo: string | undefined, mensaje: string): string {
  switch (codigo) {
    case "invalid_credentials":
      return "Correo o contraseña incorrectos.";
    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta con ese correo. Inicia sesión.";
    case "weak_password":
      return "La contraseña es muy débil. Usa al menos 8 caracteres con letras y números.";
    case "email_not_confirmed":
      return "Confirma tu correo antes de iniciar sesión.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Demasiados intentos. Espera un momento y vuelve a intentar.";
    default:
      return `No se pudo completar la operación: ${mensaje}`;
  }
}
