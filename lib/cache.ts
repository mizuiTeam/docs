const store = new Map<string, unknown>();

/**
 * Memoiza leituras de disco em produção (o conteúdo é imutável após o build).
 * Em desenvolvimento sempre relê, para refletir edições nos .mdx sem reiniciar.
 */
export function cached<T>(key: string, factory: () => T): T {
  if (process.env.NODE_ENV !== 'production') return factory();
  if (!store.has(key)) store.set(key, factory());
  return store.get(key) as T;
}
