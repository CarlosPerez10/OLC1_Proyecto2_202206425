'use client';

import { Symbol } from '@/types/compiler.types';
import { Database } from 'lucide-react';

interface SymbolTableProps {
  symbols: Symbol[];
}

export default function SymbolTable({ symbols }: SymbolTableProps) {
  if (symbols.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-darker">
        <div className="text-center text-gray-500">
          <Database className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No hay símbolos para mostrar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-darker">
      <div className="p-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-400 font-semibold">Identificador</th>
                <th className="text-left py-3 px-4 text-gray-400 font-semibold">Tipo</th>
                <th className="text-left py-3 px-4 text-gray-400 font-semibold">Valor</th>
                <th className="text-left py-3 px-4 text-gray-400 font-semibold">Línea</th>
                <th className="text-left py-3 px-4 text-gray-400 font-semibold">Columna</th>
              </tr>
            </thead>
            <tbody>
              {symbols.map((symbol, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-800 hover:bg-dark transition-colors"
                >
                  <td className="py-3 px-4 text-primary font-mono">{symbol.id}</td>
                  <td className="py-3 px-4 text-secondary">{symbol.type}</td>
                  <td className="py-3 px-4 text-gray-300 font-mono">
                    {String(symbol.value)}
                  </td>
                  <td className="py-3 px-4 text-gray-400">{symbol.line}</td>
                  <td className="py-3 px-4 text-gray-400">{symbol.column}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}