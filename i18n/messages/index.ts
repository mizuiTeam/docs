import { es } from './es';
import { ptBR, type Messages } from './pt-BR';

export type { Messages };

/** Textos da interface por idioma (códigos iguais aos de navigation.languages no docs.json). */
export const MESSAGES: Record<string, Messages> = {
  'pt-BR': ptBR,
  es,
};
