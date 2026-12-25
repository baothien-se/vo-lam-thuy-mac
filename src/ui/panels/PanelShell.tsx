import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';

export function PanelShell({
  title,
  onClose,
  children,
  maxWidth = 'max-w-3xl',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  const locale = useGameStore((s) => s.locale);

  return (
    <div
      className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-2.5 sm:p-5"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`ink-scroll-panel rounded-2xl w-full ${maxWidth} max-h-[88dvh] flex flex-col overflow-hidden text-amber-50`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-amber-300/20 bg-stone-950/60 shrink-0">
          <h2 className="text-sm sm:text-base font-bold tracking-wide text-amber-200">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-stone-800/80 hover:bg-stone-700 text-amber-100 cursor-pointer"
            aria-label={t(locale, 'menu.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-3 sm:p-4 overflow-y-auto allow-scroll space-y-4">{children}</div>
      </div>
    </div>
  );
}
