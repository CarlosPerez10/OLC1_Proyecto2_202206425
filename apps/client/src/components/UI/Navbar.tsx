'use client';

import { Code2, Github } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="bg-dark border-b border-gray-700 px-6 py-3 flex items-center justify-between shadow-lg">
      <div className="flex items-center space-x-3">
        <Code2 className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            SimplicodIDE
          </h1>
          <p className="text-xs text-gray-400">Compilador OLC1 - Proyecto 2</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <span className="text-sm text-gray-400">
          📚 Carnet: <span className="text-primary font-semibold">202206425</span>
        </span>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-400 hover:text-white transition-colors"
        >
          <Github className="w-5 h-5" />
        </a>
      </div>
    </nav>
  );
}