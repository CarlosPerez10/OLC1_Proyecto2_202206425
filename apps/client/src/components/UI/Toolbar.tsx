'use client';

import { Play, Trash2, FileCode, Download, Upload } from 'lucide-react';
import { downloadFile } from '@/utils/helpers';

interface ToolbarProps {
  onRun: () => void;
  onClear: () => void;
  onExample: () => void;
  onLoadFile: (content: string) => void;
  loading: boolean;
  code: string;
}

export default function Toolbar({ onRun, onClear, onExample, onLoadFile, loading, code }: ToolbarProps) {
  const handleDownload = () => {
    downloadFile(code, 'codigo.sc', 'text/plain');
  };

  const handleUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.sc,.txt';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          onLoadFile(content);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="bg-dark border-b border-gray-700 px-6 py-3 flex items-center space-x-3">
      <button
        onClick={onRun}
        disabled={loading}
        className="btn-primary flex items-center space-x-2"
      >
        <Play className="w-4 h-4" />
        <span>{loading ? 'Ejecutando...' : 'Ejecutar'}</span>
      </button>

      <button
        onClick={onClear}
        disabled={loading}
        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2 disabled:bg-gray-600"
      >
        <Trash2 className="w-4 h-4" />
        <span>Limpiar</span>
      </button>

      <button
        onClick={onExample}
        disabled={loading}
        className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2 disabled:bg-gray-600"
      >
        <FileCode className="w-4 h-4" />
        <span>Ejemplo</span>
      </button>

      <div className="flex-1"></div>

      <button
        onClick={handleDownload}
        className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2"
      >
        <Download className="w-4 h-4" />
        <span>Descargar</span>
      </button>

      <button
        onClick={handleUpload}
        className="bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center space-x-2"
      >
        <Upload className="w-4 h-4" />
        <span>Cargar</span>
      </button>
    </div>
  );
}