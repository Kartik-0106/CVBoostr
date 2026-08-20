interface Props {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="rounded-xl2 border border-rose-400/30 bg-rose-400/5 p-4 text-sm">
      <p className="font-medium text-rose-500">Something didn't work</p>
      <p className="mt-1 text-ink-700">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500/90"
        >
          Try again
        </button>
      )}
    </div>
  );
}
