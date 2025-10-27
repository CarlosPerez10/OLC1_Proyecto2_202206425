'use client';

import type { CompilerError } from '@/services/api';

interface ErrorPanelProps {
  errors: CompilerError[];
  onErrorClick?: (error: CompilerError) => void;
}

export default function ErrorPanel({ errors, onErrorClick }: ErrorPanelProps) {
  if (errors.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-green-400 font-mono">
        <div className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <p className="text-xl">Sin errores</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-2 font-mono text-sm">
      {errors.map((error, index) => (
        <div
          key={index}
          onClick={() => onErrorClick?.(error)}
          className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg hover:bg-red-900/30 cursor-pointer transition-all duration-200 hover:scale-[1.02]"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded font-bold">
                  {error.type}
                </span>
                <span className="text-red-300 text-xs">
                  📄 {error.file}
                </span>
              </div>
              <p className="text-red-200 mb-1">{error.message}</p>
              <div className="text-xs text-red-400/70">
                📍 Línea {error.line}, Columna {error.column}
              </div>
            </div>
            <div className="text-red-400/50 text-xs ml-4">
              #{index + 1}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}