'use client';

import { Download } from 'lucide-react';
import { downloadFile } from '@/utils/helpers';

interface ErrorReportProps {
  astDot: string;
}

export default function ErrorReport({ astDot }: ErrorReportProps) {
  const handleDownloadDot = () => {
    if (astDot) {
      downloadFile(astDot, 'ast.dot', 'text/plain');
    }
  };

  if (!astDot) {
    return (
      <div className="h-full flex items-center justify-center bg-darker">
        <div className="text-center text-gray-500">
          <p className="text-sm">No hay reporte de errores disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-darker">
      <div className="flex-1 overflow-auto p-4">
        <pre className="font-mono text-xs text-gray-300 whitespace-pre-wrap">
          {astDot}
        </pre>
      </div>
      
      <div className="bg-dark border-t border-gray-700 px-4 py-3 flex justify-end">
        <button
          onClick={handleDownloadDot}
          className="btn-secondary flex items-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>Descargar DOT</span>
        </button>
      </div>
    </div>
  );
}