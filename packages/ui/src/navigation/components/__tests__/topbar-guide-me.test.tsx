// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFullviewStore } from '../../../stores/fullview';
import { TopBar } from '../TopBar';

vi.mock('../../../export/components/ExportPreviewModal', () => ({ ExportPreviewModal: () => null }));

const route = { page: 'guide', guideId: 'g1' } as const;

function open(elementMeta: unknown, editing = false) {
  useFullviewStore.setState({
    editing,
    guideExportData: { guideId: 'g1', guide: {}, steps: [{ id: 's1', elementMeta }], screenshots: new Map() } as never,
  });
  const onGuideMe = vi.fn();
  render(<TopBar route={route} onGuideMe={onGuideMe} />);
  return onGuideMe;
}

afterEach(() => useFullviewStore.setState({ editing: false, guideExportData: null }));

describe('TopBar Guide Me', () => {
  it('starts Guide Me for a guide with a step that can be replayed', () => {
    const onGuideMe = open({ selector: '#a', tagName: 'BUTTON' });
    fireEvent.click(screen.getByRole('button', { name: /guide ?me$/i }));
    expect(onGuideMe).toHaveBeenCalledWith('g1');
  });

  it('is not offered when nothing can be replayed', () => {
    open(undefined);
    expect(screen.queryByRole('button', { name: /guide ?me$/i })).toBeNull();
  });

  it('is not offered while editing', () => {
    open({ selector: '#a', tagName: 'BUTTON' }, true);
    expect(screen.queryByRole('button', { name: /guide ?me$/i })).toBeNull();
  });
});
