'use client';

interface ConsoleProps {
  output: string;
}

export default function Console({ output }: ConsoleProps) {
  return (
    <div className="h-full bg-slate-950 p-4 font-mono text-sm text-slate-100 whitespace-pre-wrap overflow-auto">
      {output || (
        <div className="text-slate-500 italic">
          💡 La salida del programa aparecerá aquí...
        </div>
      )}
    </div>
  );
}