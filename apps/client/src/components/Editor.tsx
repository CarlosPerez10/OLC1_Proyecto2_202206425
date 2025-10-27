'use client';

interface EditorProps {
  code: string;
  onChange: (value: string) => void;
}

export default function Editor({ code, onChange }: EditorProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const lines = code.split('\n').length;
  const lineNumbers = Array.from({ length: Math.max(lines, 20) }, (_, i) => i + 1);

  return (
    <div className="flex h-[600px] font-mono text-sm bg-slate-950">
      {/* Line Numbers */}
      <div className="bg-slate-900 text-slate-500 px-4 py-4 select-none border-r border-slate-700">
        {lineNumbers.map((num) => (
          <div key={num} className="text-right leading-6">
            {num}
          </div>
        ))}
      </div>

      {/* Text Area */}
      <textarea
        value={code}
        onChange={handleChange}
        className="flex-1 p-4 bg-slate-950 text-slate-100 resize-none focus:outline-none leading-6"
        spellCheck={false}
        placeholder="// Escribe tu código Simplicod aquí..."
      />
    </div>
  );
}