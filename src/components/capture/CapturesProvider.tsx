import type { ReactNode } from 'react';
import { CapturesContext, useCapturesState } from '../../hooks/useCaptures';

export function CapturesProvider({ children }: { children: ReactNode }) {
  return <CapturesContext.Provider value={useCapturesState()}>{children}</CapturesContext.Provider>;
}
