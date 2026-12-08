import { useEffect } from 'react';
import { SHOP } from './shop.js';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SHOP.name}` : SHOP.name;
  }, [title]);
}
