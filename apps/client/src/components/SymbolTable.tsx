'use client';

interface Symbol {
  id: string;
  type: string;
  value: any;
  line: number;
  column: number;
}

interface SymbolTableProps {
  symbols: Symbol[];
}

export default function SymbolTable({ symbols }: SymbolTableProps) {
  if (symbols.length === 0) {
    return (
      <div className="h-full bg-slate-950 p-6 flex items-center justify-center text-slate-500">
        <div className="text-center">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-lg font-semibold">No hay símbolos</p>
          <p className="text-sm mt-2">Declara variables para verlas aquí</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-slate-950 overflow-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-900 sticky top-0 z-10">
          <tr>
            <th className="px-4 py-3 text-purple-300 font-semibold">Identificador</th>
            <th className="px-4 py-3 text-purple-300 font-semibold">Tipo</th>
            <th className="px-4 py-3 text-purple-300 font-semibold">Valor</th>
            <th className="px-4 py-3 text-purple-300 font-semibold">Línea</th>
            <th className="px-4 py-3 text-purple-300 font-semibold">Columna</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {symbols.map((symbol, index) => (
            <tr key={index} className="hover:bg-slate-900/50 transition-colors">
              <td className="px-4 py-3 text-cyan-300 font-mono">{symbol.id}</td>
              <td className="px-4 py-3 text-green-300">{symbol.type}</td>
              <td className="px-4 py-3 text-yellow-300 font-mono">{String(symbol.value)}</td>
              <td className="px-4 py-3 text-slate-400">{symbol.line}</td>
              <td className="px-4 py-3 text-slate-400">{symbol.column}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}