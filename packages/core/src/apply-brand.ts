import { valuescoutStoreBuild } from '@/core/store-build';

export function applyBrand(element: HTMLElement): void {
  if (valuescoutStoreBuild) element.dataset.brand = 'valuescout';
}
