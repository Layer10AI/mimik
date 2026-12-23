import { splitAtShortcut } from '@mimik/core/capture/split-at-shortcut';
import { i18n } from '@mimik/core/env';
import { restoreNarratedDescription } from '@mimik/core/guides/service';
import type { Screenshot, Step } from '@mimik/core/guides/types';
import { logger } from '@mimik/core/logger';
import { renderScreenshot } from '@mimik/core/screenshot/render';
import { Check, Copy, Loader2, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAskAi } from '../../ai/hooks/use-ask-ai';
import { ConfirmDialog } from '../../common/components/ConfirmDialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/ui/tooltip';
import { useCardDrag } from '../hooks/use-card-drag';
import { useSeen } from '../hooks/use-seen';
import type { DragHandleProps } from '../types';
import { DragGrip } from './DragGrip';
import { StepPicture } from './StepPicture';
import { StepSourceBadge } from './StepSourceBadge';

interface StepCardProps {
  step: Step;
  number: number;
  screenshot: Screenshot | undefined;
  onDescriptionChange?: (stepId: string, description: string) => void;
  onDelete?: (stepId: string) => void;
  dragHandleProps?: DragHandleProps;
  onOpenEditor?: (stepId: string, tool: 'annotate' | 'redact' | 'crop' | 'target') => void;
  onCopy?: (stepId: string) => void;
  placeholderRatio?: number;
  frameRatio?: number;
  readOnly?: boolean;
  onChanged?: () => void;
  hasApiKey?: boolean;
}

export function StepCard({
  step,
  number,
  screenshot,
  onDescriptionChange,
  onDelete,
  dragHandleProps,
  onOpenEditor,
  placeholderRatio,
  frameRatio,
  readOnly,
  onChanged,
  hasApiKey,
}: StepCardProps) {
  const [description, setDescription] = useState(step.description);
  const shortcut = splitAtShortcut(step.description, step.action);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const cardDrag = useCardDrag(dragHandleProps);
  const cardRef = useRef<HTMLDivElement>(null);
  const seen = useSeen(cardRef);

  useEffect(() => {
    setDescription(step.description);
  }, [step.description]);

  const handleDescriptionBlur = () => {
    if (description !== step.description) onDescriptionChange?.(step.id, description);
  };

  const askAi = useAskAi(
    description,
    (next) => {
      setDescription(next);
      onDescriptionChange?.(step.id, next);
    },
    !readOnly && !step.aiPending && Boolean(hasApiKey),
  );

  const spoken = step.narratedDescription?.trim();
  const canRestoreSpoken = !readOnly && !step.aiPending && Boolean(spoken) && spoken !== description.trim();

  const handleRestoreSpoken = async () => {
    const restored = await restoreNarratedDescription(step.id);
    if (!restored) return;
    setDescription(restored);
    onChanged?.();
  };

  const handleDelete = () => {
    setConfirmDelete(false);
    onDelete?.(step.id);
  };

  const handleCopy = async () => {
    if (!screenshot) return;
    try {
      const rendered = await renderScreenshot(screenshot, { format: 'image/png' });
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': rendered })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      logger.error(' Copy to clipboard failed', err);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
    dragHandleProps?.onDragOver(e);
  };

  return (
    <div
      ref={cardRef}
      {...cardDrag}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDragEnd={() => {
        setDragOver(false);
        dragHandleProps?.onDragEnd();
      }}
      className={`rounded-[14px] ${dragOver ? 'ring-2 ring-accent ring-offset-8 ring-offset-card' : ''}`}
    >
      <div className="mb-3 flex items-start gap-3">
        {dragHandleProps && (
          <span className="flex h-9 items-center">
            <DragGrip />
          </span>
        )}
        <span className="mt-1 flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-secondary px-1.5 text-sm font-bold tabular-nums text-foreground">
          {number}
        </span>
        <div className="min-w-0 flex-1 pt-[5px]">
          {step.aiPending ? (
            <span className="flex items-center gap-1.5 text-lg font-semibold leading-snug text-muted-foreground">
              <Loader2 size={18} className="animate-spin" />
              {i18n.t('editor.writingStepDescription')}
            </span>
          ) : readOnly ? (
            <p className="text-lg font-semibold leading-snug text-foreground whitespace-pre-wrap break-words">
              {shortcut ? (
                <>
                  {shortcut[0]}
                  <kbd className="rounded-md border border-border bg-background px-1.5 py-px font-[inherit] text-[0.85em] font-semibold whitespace-nowrap">
                    {shortcut[1]}
                  </kbd>
                  {shortcut[2]}
                </>
              ) : (
                step.description
              )}
            </p>
          ) : (
            <textarea
              className="block w-full text-lg font-semibold resize-none overflow-hidden outline-none border-0 bg-transparent p-0 leading-snug text-foreground"
              value={description}
              rows={1}
              ref={(el) => {
                if (el) {
                  el.style.height = '0';
                  el.style.height = `${el.scrollHeight}px`;
                }
              }}
              onChange={(e) => setDescription(e.target.value)}
              onSelect={askAi.onSelect}
              onBlur={handleDescriptionBlur}
            />
          )}
          {!step.aiPending && step.descriptionSource && (
            <div className="mt-1.5">
              <StepSourceBadge source={step.descriptionSource} />
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {canRestoreSpoken && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => void handleRestoreSpoken()}
                  aria-label={i18n.t('editor.restoreSpoken')}
                  className="flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-secondary text-muted-foreground hover:text-success"
                >
                  <Undo2 size={18} strokeWidth={1.75} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{i18n.t('editor.restoreSpoken')}</TooltipContent>
            </Tooltip>
          )}
          {askAi.trigger}
          {screenshot && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleCopy}
                  aria-label={i18n.t('editor.copyScreenshot')}
                  className={`flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-secondary ${copied ? 'text-success' : 'text-muted-foreground hover:text-success'}`}
                >
                  {copied ? <Check size={18} strokeWidth={1.75} /> : <Copy size={18} strokeWidth={1.75} />}
                </button>
              </TooltipTrigger>
              <TooltipContent>{i18n.t('editor.copyScreenshot')}</TooltipContent>
            </Tooltip>
          )}
          {!readOnly && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setConfirmDelete(true)}
                  aria-label={i18n.t('recording.deleteStep')}
                  className="flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-secondary text-muted-foreground hover:text-destructive"
                >
                  <Trash2 size={18} strokeWidth={1.75} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{i18n.t('recording.deleteStep')}</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
      <StepPicture
        step={step}
        number={number}
        screenshot={screenshot}
        near={seen}
        placeholderRatio={placeholderRatio}
        frameRatio={frameRatio}
        readOnly={readOnly}
        onOpenEditor={onOpenEditor}
        onChanged={onChanged}
      />
      <ConfirmDialog
        open={confirmDelete}
        heading={i18n.t('editor.deleteThisStep')}
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
