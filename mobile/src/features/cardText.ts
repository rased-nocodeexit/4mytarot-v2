import { useCallback, useMemo } from 'react';

import { useContent } from '@/state/content';
import { useT } from '@/state/settings';

/** Names and screen-reader labels of cards in the UI language. */
export function useCardText() {
  const { card } = useContent();
  const t = useT();
  const name = useCallback((id: number) => card(id)?.name ?? '', [card]);
  const label = useCallback(
    (id: number, reversed: boolean) => `${name(id)}${reversed ? `, ${t('common.reversed')}` : ''}`,
    [name, t],
  );
  return useMemo(() => ({ name, label }), [name, label]);
}
