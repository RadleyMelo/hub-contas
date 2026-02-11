interface ExtratoErrorProps {
  retriesLeft: number;
  onRetry: () => void;
}

export default function ExtratoError({ retriesLeft, onRetry }: ExtratoErrorProps) {
  const hasRetries = retriesLeft > 0;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6">
      <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="#ef4444" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-gray-900 mb-1">
        Não foi possível carregar os lançamentos
      </p>
      <p className="text-xs text-gray-400 mb-5 text-center">
        {hasRetries
          ? `Ocorreu um erro inesperado. Você pode tentar novamente (${retriesLeft} tentativa${retriesLeft > 1 ? "s" : ""} restante${retriesLeft > 1 ? "s" : ""}).`
          : "Número máximo de tentativas atingido. Tente novamente mais tarde."}
      </p>
      {hasRetries && (
        <button
          onClick={onRetry}
          className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition"
        >
          Tentar novamente
        </button>
      )}
    </div>
  );
}
