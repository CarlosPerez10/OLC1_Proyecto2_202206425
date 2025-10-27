'use client';

import { Terminal, AlertCircle, Database, Network } from 'lucide-react';

interface TabPanelProps {
  activeTab: 'console' | 'errors' | 'symbols' | 'ast';
  onTabChange: (tab: 'console' | 'errors' | 'symbols' | 'ast') => void;
}

export default function TabPanel({ activeTab, onTabChange }: TabPanelProps) {
  const tabs = [
    { id: 'console' as const, label: 'Consola', icon: Terminal },
    { id: 'errors' as const, label: 'Errores', icon: AlertCircle },
    { id: 'symbols' as const, label: 'Símbolos', icon: Database },
    { id: 'ast' as const, label: 'AST', icon: Network },
  ];

  return (
    <div className="bg-dark border-b border-gray-700 flex">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center space-x-2 px-6 py-3 font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-darker text-primary border-b-2 border-primary'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}