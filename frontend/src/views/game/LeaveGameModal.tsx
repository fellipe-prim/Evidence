"use client";

interface LeaveGameModalProps {
  isLeaving: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function LeaveGameModal({ isLeaving, onConfirm, onClose }: LeaveGameModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm space-y-4 rounded-2xl border border-zinc-700 bg-zinc-900 p-5 text-zinc-100 shadow-2xl">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-red-400">
            Abandonar investigação
          </p>
          <h2 className="text-lg font-bold">Sair da partida?</h2>
          <p className="text-xs leading-relaxed text-zinc-400">
            Você será eliminado e não poderá voltar. Suas cartas serão reveladas para
            os outros detetives.
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-500"
          >
            Continuar jogando
          </button>
          <button
            type="button"
            disabled={isLeaving}
            onClick={onConfirm}
            className="cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-500 disabled:cursor-wait disabled:opacity-60"
          >
            {isLeaving ? "Saindo..." : "Sair da partida"}
          </button>
        </div>
      </div>
    </div>
  );
}
