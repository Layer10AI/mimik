import { i18n } from '@mimik/core/env';
import { replaceScreenshot } from '@mimik/core/guides/service';
import type { Screenshot, Step } from '@mimik/core/guides/types';
import { imageDimensions } from '@mimik/core/screenshot/render';
import { ImagePlaceholder } from './ImagePlaceholder';
import { ScreenshotView } from './ScreenshotView';

interface StepPictureProps {
  step: Step;
  number: number;
  screenshot: Screenshot | undefined;
  near: boolean;
  placeholderRatio?: number;
  frameRatio?: number;
  readOnly?: boolean;
  onOpenEditor?: (stepId: string, tool: 'annotate' | 'redact' | 'crop' | 'target') => void;
  onChanged?: () => void;
}

export function StepPicture({
  step,
  number,
  screenshot,
  near,
  placeholderRatio,
  frameRatio,
  readOnly,
  onOpenEditor,
  onChanged,
}: StepPictureProps) {
  if (!screenshot) {
    return (
      <ImagePlaceholder
        label={i18n.t('editor.noScreenshot')}
        ratio={placeholderRatio}
        className="w-full !rounded-[14px]"
        onUpload={
          readOnly
            ? undefined
            : async (file) => {
                await replaceScreenshot(step.id, file, await imageDimensions(file));
                onChanged?.();
              }
        }
      />
    );
  }

  if (!near) {
    return <div className="rounded-[14px] bg-background shadow-frame" style={{ aspectRatio: frameRatio ?? 16 / 9 }} />;
  }

  return (
    <ScreenshotView
      screenshot={screenshot}
      alt={`Step ${number} screenshot`}
      className="!rounded-[14px] !border-0 shadow-card"
      crop
      frameRatio={frameRatio}
      readOnly={readOnly}
      onOpenEditor={!readOnly && onOpenEditor ? (tool) => onOpenEditor(step.id, tool) : undefined}
      onChanged={onChanged}
    />
  );
}
