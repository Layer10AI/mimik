import { i18n } from '@mimik/core/env';
import { BUNDLE_EXTENSION } from '@mimik/core/transfer/schema';
import { ArrowDownWideNarrow, Check, LayoutGrid, LayoutList, Upload } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '../../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/ui/tooltip';
import { useFullview } from '../../stores/use-fullview';
import { bundleFrom } from '../lib/bundle-from';
import type { SortKey } from '../types';

const sortLabelKeys: Record<SortKey, string> = {
  recent: 'sort.recentFirst',
  oldest: 'sort.oldestFirst',
  alpha: 'sort.alphaAZ',
  steps: 'sort.mostSteps',
};

export function LibraryTools() {
  const { sort, setSort, display, setDisplay, setImportFile } = useFullview((s) => ({
    sort: s.sort,
    setSort: s.setSort,
    display: s.display,
    setDisplay: s.setDisplay,
    setImportFile: s.setImportFile,
  }));
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex items-center gap-1">
      <input
        ref={fileRef}
        type="file"
        accept={`.${BUNDLE_EXTENSION}`}
        className="hidden"
        onChange={(e) => {
          setImportFile(bundleFrom(e.target.files));
          e.target.value = '';
        }}
      />
      <Button variant="ghost" onClick={() => fileRef.current?.click()}>
        <Upload />
        {i18n.t('import.button')}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost">
            <ArrowDownWideNarrow />
            {i18n.t(sortLabelKeys[sort] as any)}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(Object.keys(sortLabelKeys) as SortKey[]).map((key) => (
            <DropdownMenuItem key={key} onSelect={() => setSort(key)}>
              <span className="flex-1">{i18n.t(sortLabelKeys[key] as any)}</span>
              {sort === key && <Check />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={display === 'list' ? i18n.t('sort.gridView') : i18n.t('sort.listView')}
            onClick={() => setDisplay(display === 'list' ? 'grid' : 'list')}
          >
            {display === 'list' ? <LayoutGrid /> : <LayoutList />}
          </Button>
        </TooltipTrigger>
        <TooltipContent align="end">
          {display === 'list' ? i18n.t('sort.gridView') : i18n.t('sort.listView')}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
