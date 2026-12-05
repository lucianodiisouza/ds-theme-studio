import { cloneTheme, type ThemeConfig } from "./theme";

type Listener = (t: ThemeConfig) => void;

export type Store = {
  get(): ThemeConfig;
  /** Muta um rascunho e notifica quem escuta. */
  update(fn: (draft: ThemeConfig) => void): void;
  replace(t: ThemeConfig): void;
  subscribe(fn: Listener): () => void;
};

export function createStore(initial: ThemeConfig): Store {
  let state = cloneTheme(initial);
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l(state));
  return {
    get: () => state,
    update(fn) {
      const draft = cloneTheme(state);
      fn(draft);
      state = draft;
      emit();
    },
    replace(t) {
      state = cloneTheme(t);
      emit();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
