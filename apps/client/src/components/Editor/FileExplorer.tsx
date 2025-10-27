'use client';

import { File, Plus } from 'lucide-react';

export default function FileExplorer() {
  return (
    <div className="w-64 bg-dark border-r border-gray-700 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-300">Archivos</h3>
        <button className="text-gray-400 hover:text-white">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center space-x-2 px-3 py-2 bg-primary/20 text-primary rounded-lg cursor-pointer">
          <File className="w-4 h-4" />
          <span className="text-sm">main.sc</span>
        </div>
      </div>
    </div>
  );
}