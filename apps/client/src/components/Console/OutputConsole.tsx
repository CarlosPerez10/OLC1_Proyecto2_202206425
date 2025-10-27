'use client';

import { CompilerMetrics } from '@/types/compiler.types';
import { formatTime } from '@/utils/helpers';

interface OutputConsoleProps {
  output: string;
  metrics?: CompilerMetrics;
}

export default function OutputConsole({ output, metrics }: OutputConsoleProps) {
  return (
    <div className="h-full flex flex-col bg-darker">
      <div className="flex-1 overflow-auto p-4">
        <pre className="font-mono text-sm text-green-400 whitespace-pre-wrap">
          {output || '🔹 La salida del programa aparecerá aquí...'}
        </pre>
      </div>

      {metrics && (
        <div className="bg-dark border-t border-gray-700 px-4 py-2 flex items-center space-x-6 text-xs text-gray-400">
          <div>
            <span className="text-gray-500">Análisis:</span>{' '}
            <span className="text-primary font-semibold">{formatTime(metrics.parseTimeMs)}</span>
          </div>
          <div>
            <span className="text-gray-500">Ejecución:</span>{' '}
            <span className="text-secondary font-semibold">{formatTime(metrics.execTimeMs)}</span>
          </div>
          <div>
            <span className="text-gray-500">Total:</span>{' '}
            <span className="text-white font-semibold">
              {formatTime(metrics.parseTimeMs + metrics.execTimeMs)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}