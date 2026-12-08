import 'server-only';
import { watch } from 'node:fs';
import { CONTENT_ROOT } from '@/lib/docs/paths';

type CacheState = { store: Map<string, unknown>; watching: boolean };

// No globalThis, para a memória sobreviver ao recarregamento dos módulos do `next dev`
const state: CacheState = ((globalThis as { __docsCache?: CacheState }).__docsCache ??= {
  store: new Map(),
  watching: false,
});

/**
 * Memoiza leituras de disco. Em produção o conteúdo é imutável após o build. Em desenvolvimento,
 * qualquer mudança em content/ limpa a memória: as edições nos .mdx aparecem sem reiniciar, e
 * uma página não relê o conteúdo inteiro a cada chamada (sem isso, cada página levava minutos).
 */
export function cached<T>(key: string, factory: () => T): T {
  if (process.env.NODE_ENV !== 'production' && !state.watching) {
    state.watching = true;
    watch(CONTENT_ROOT, { recursive: true }, () => state.store.clear());
  }
  if (!state.store.has(key)) state.store.set(key, factory());
  return state.store.get(key) as T;
}
