import { i18n } from '#imports';
import { SadMascot } from './SadMascot';

export function ExitConfirmation({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-5">
      <div className="bg-card rounded-2xl shadow-2xl p-6 w-full max-w-80 text-center flex flex-col items-center">
        <SadMascot />
        <h3 className="text-lg font-semibold text-balance text-foreground mt-3 mb-1">{i18n.t('guideme.exitTitle')}</h3>
        <p className="text-sm text-pretty text-muted-foreground leading-relaxed mb-5">
          {i18n.t('guideme.exitMessage')}
        </p>
        <div className="flex gap-2.5 w-full">
          <button
            onClick={onCancel}
            className="flex-1 h-11 rounded-xl font-semibold text-sm bg-secondary text-foreground hover:bg-lavender transition-colors"
          >
            {i18n.t('guideme.stay')}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 h-11 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            {i18n.t('guideme.exit')}
          </button>
        </div>
      </div>
    </div>
  );
}
