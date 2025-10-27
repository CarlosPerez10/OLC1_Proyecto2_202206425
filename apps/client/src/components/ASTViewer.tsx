'use client';

interface ASTViewerProps {
  dotCode: string;
}

export default function ASTViewer({ dotCode }: ASTViewerProps) {
  if (!dotCode) {
    return (
      <div className="h-full bg-slate-950 p-6 flex items-center justify-center text-slate-500">
        <div className="text-center">
          <div className="text-6xl mb-4">🌳</div>
          <p className="text-lg font-semibold">No hay AST generado</p>
          <p className="text-sm mt-2">Ejecuta código para ver el árbol sintáctico</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-slate-950 p-4 overflow-auto">
      <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">
        {dotCode}
      </pre>
    </div>
  );
}