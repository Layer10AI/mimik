import { valuescoutStoreBuild } from '@/core/store-build';

export const BRAND_PALETTE = valuescoutStoreBuild
  ? { accent: '#B4461B', ink: '#2E2723', soft: '#F3CDB9', frame: '#17120F', tooltip: 'rgba(31, 25, 22, 0.92)' }
  : { accent: '#1E1B4B', ink: '#1E1B4B', soft: '#C7D2FE', frame: '#0B0A1F', tooltip: 'rgba(17, 15, 43, 0.92)' };
