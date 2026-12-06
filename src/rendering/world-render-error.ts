export class RendererStartError extends Error {}
export function worldRenderError(error: unknown) {
  return error instanceof RendererStartError
    ? 'WebGL konnte nicht gestartet werden. Bitte Hardwarebeschleunigung aktivieren oder einen aktuellen Browser verwenden.'
    : 'Die Karte konnte nicht aufgebaut werden. Bitte die Seite neu laden.';
}
