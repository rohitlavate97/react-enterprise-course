import { createContext, use } from 'react';

export interface ModalContextValue {
  titleId: string;
  close: () => void;
}

export const ModalContext = createContext<ModalContextValue | null>(null);

/** Used by the Modal.* parts; a clear error beats a silent no-op. */
export function useModalContext(part: string): ModalContextValue {
  const value = use(ModalContext);
  if (value === null) throw new Error(`<Modal.${part}> must be used inside <Modal>.`);
  return value;
}
