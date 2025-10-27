'use client';

import { CompilerError } from '@/types/compiler.types';
import { getErrorColor } from '@/utils/helpers';
import { AlertCircle } from 'lucide-react';

interface ErrorListProps {
  errors: CompilerError[];
}

export default function ErrorList({ errors }: ErrorListProps) {
  if (errors.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-darker">
        <div className="text-center text-gray-500">
          <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">✅ No hay errores</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-darker">
      <div className="p-4 space-y-2">
        {errors.map((error, index) => (
          <div
            key={index}
            className="bg-dark border border-red-900/50 rounded-lg p-4 hover:border-red-700 transition-colors"
          >
            <div className="flex items-start space-x-3">
              <AlertCircle className={`w-5 h-5 mt-0.5 ${getErrorColor(error.type)}`} />
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`text-xs font-bold ${getErrorColor(error.type)}`}>
                    {error.type.toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-500">
                    {error.file}:{error.line}:{error.column}
                  </span>
                </div>
                <p className="text-sm text-gray-300">{error.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}