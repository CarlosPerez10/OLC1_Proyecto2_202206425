'use client';

import { useState, useRef } from 'react';
import MonacoEditor from '@monaco-editor/react';

interface CompilerResult {
  output: string;
  symbols: Array<{
    id: string;
    type: string;
    value: any;
    line: number;
    column: number;
  }>;
  errors: Array<{
    type: string;
    description: string;
    line: number;
    column: number;
  }>;
  ast: string;
}

export default function Home() {
  const [code, setCode] = useState(`// Escribe tu código SimpliCode aquí
entero x con valor 10;
entero y con valor 20;
entero suma con valor x + y;

imprimir "La suma es: ";
imprimir suma;`);
  const [output, setOutput] = useState('');
  const [symbols, setSymbols] = useState<any[]>([]);
  const [errors, setErrors] = useState<any[]>([]);
  const [ast, setAst] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRun = async () => {
    if (!code.trim()) {
      alert('Por favor, escribe código antes de ejecutar.');
      return;
    }

    setIsLoading(true);
    setOutput('Compilando...');
    setSymbols([]);
    setErrors([]);
    setAst('');

    try {
      console.log('📤 Enviando código al backend:', code.substring(0, 100) + '...');

      const response = await fetch('http://localhost:4000/api/compiler/compile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      console.log('📥 Respuesta del servidor:', response.status);

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data: CompilerResult = await response.json();
      console.log('✅ Datos recibidos:', data);

      setOutput(data.output || 'Sin salida');
      setSymbols(data.symbols || []);
      setErrors(data.errors || []);
      setAst(data.ast || 'Sin AST generado');

      if (data.errors && data.errors.length > 0) {
        console.warn('⚠️ Errores encontrados:', data.errors);
      }

    } catch (error: any) {
      console.error('❌ Error al compilar:', error);
      setOutput('');
      setErrors([{
        type: 'Conexión',
        description: `No se pudo conectar con el servidor: ${error.message}`,
        line: 0,
        column: 0
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setCode('');
    setOutput('');
    setSymbols([]);
    setErrors([]);
    setAst('');
  };

  const handleOpenFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setCode(content);
      };
      reader.readAsText(file);
    }
  };

  const handleSaveFile = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codigo.sc';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleNewFile = () => {
    if (code.trim() && !confirm('¿Deseas crear un nuevo archivo? Se perderá el código actual.')) {
      return;
    }
    setCode('');
    setOutput('');
    setSymbols([]);
    setErrors([]);
    setAst('');
  };

  return (
    <div className="min-h-screen bg-darker text-white p-6">
      {/* Header */}
      <header className="mb-6">
        <h1 className="text-4xl font-bold text-center mb-6 text-white">
          SimpliCode IDE
        </h1>
        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={handleRun}
            disabled={isLoading}
            className="btn-primary flex items-center gap-2"
          >
            {isLoading ? '⏳ Ejecutando...' : '▶️ Ejecutar'}
          </button>
          <button
            onClick={handleClear}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            🗑️ Limpiar
          </button>
          <button
            onClick={handleNewFile}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            📄 Nuevo
          </button>
          <button
            onClick={handleOpenFile}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            📂 Abrir
          </button>
          <button
            onClick={handleSaveFile}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            💾 Guardar
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="*"
          onChange={handleFileChange}
          className="hidden"
        />
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Editor */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            💻 Editor de Código
          </h2>
          <div className="border-2 border-gray-700 rounded-lg overflow-hidden">
            <MonacoEditor
              height="550px"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                wordWrap: 'on',
                tabSize: 2,
              }}
            />
          </div>
        </div>

        {/* Console */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            📟 Consola
          </h2>
          <div className="bg-black rounded-lg p-4 h-[550px] overflow-auto font-mono text-sm border-2 border-gray-800">
            <pre className="whitespace-pre-wrap text-green-400">
              {output || 'Sin salida'}
            </pre>
          </div>
        </div>

        {/* Symbol Table */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            📊 Tabla de Símbolos
          </h2>
          <div className="overflow-auto h-[350px] border-2 border-gray-700 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-gray-700 sticky top-0">
                <tr>
                  <th className="p-3 text-left">ID</th>
                  <th className="p-3 text-left">Tipo</th>
                  <th className="p-3 text-left">Valor</th>
                  <th className="p-3 text-left">Línea</th>
                  <th className="p-3 text-left">Columna</th>
                </tr>
              </thead>
              <tbody>
                {symbols.length > 0 ? (
                  symbols.map((symbol, index) => (
                    <tr key={index} className="border-b border-gray-700 hover:bg-gray-800">
                      <td className="p-3 font-semibold text-primary">{symbol.id}</td>
                      <td className="p-3 text-secondary">{symbol.type}</td>
                      <td className="p-3">{String(symbol.value)}</td>
                      <td className="p-3">{symbol.line}</td>
                      <td className="p-3">{symbol.column}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-gray-500">
                      Sin símbolos
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Errors */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            ❌ Errores
          </h2>
          <div className="overflow-auto h-[350px] border-2 border-gray-700 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-gray-700 sticky top-0">
                <tr>
                  <th className="p-3 text-left">Tipo</th>
                  <th className="p-3 text-left">Descripción</th>
                  <th className="p-3 text-left">Línea</th>
                  <th className="p-3 text-left">Columna</th>
                </tr>
              </thead>
              <tbody>
                {errors.length > 0 ? (
                  errors.map((error, index) => (
                    <tr key={index} className="border-b border-gray-700 hover:bg-gray-800">
                      <td className="p-3 font-semibold text-red-500">{error.type}</td>
                      <td className="p-3">{error.description}</td>
                      <td className="p-3">{error.line}</td>
                      <td className="p-3">{error.column}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-green-500">
                      ✅ Sin errores
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* AST */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            🌳 AST (Abstract Syntax Tree)
          </h2>
          <div className="bg-black rounded-lg p-4 h-[300px] overflow-auto border-2 border-gray-800">
            <pre className="font-mono text-xs text-green-400 whitespace-pre-wrap">
              {ast || 'Sin AST generado'}
            </pre>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center text-gray-500 text-sm">
        <p>SimpliCode Compiler - OLC1 Proyecto 2 - 2024</p>
      </footer>
    </div>
  );
}