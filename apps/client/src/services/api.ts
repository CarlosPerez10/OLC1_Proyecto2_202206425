import axios from 'axios';
import { CompilerRequest, CompilerResponse } from '../types/compiler.types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export interface CompileRequest {
  code: string;
  file?: string;
}

export interface CompilerError {
  type: 'Léxico' | 'Sintáctico' | 'Semántico' | 'Ejecución';
  message: string;
  line: number;
  column: number;
  file: string;
}

export interface Symbol {
  id: string;
  type: string;
  scope: string;
  line: number;
  column: number;
}

export interface CompileResponse {
  stdout: string;
  errors: CompilerError[];
  symbols: Symbol[];
  astDot: string;
}

export const compileCode = async (code: string): Promise<CompileResponse> => {
  const response = await fetch(`${API_URL}/compile`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ 
      code, 
      file: 'main.sc' 
    } as CompileRequest),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${errorText}`);
  }

  return await response.json();
}

export const compilerAPI = {
  async run(request: CompilerRequest): Promise<CompilerResponse> {
    try {
      console.log('🚀 Enviando petición a:', `${API_URL}/run`);
      console.log('📦 Datos:', request);

      const response = await axios.post<CompilerResponse>(
        `${API_URL}/run`,
        request,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      console.log('✅ Respuesta:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error al ejecutar código:', error);
      
      if (error.response) {
        console.error('📛 Status:', error.response.status);
        console.error('📛 Data:', error.response.data);
      }

      return {
        success: false,
        stdout: '',
        errors: [{
          type: 'Error de Conexión',
          description: error.response?.data?.message || error.message || 'No se pudo conectar con el servidor',
          line: 0,
          column: 0,
          file: 'main'
        }],
        symbols: [],
        astDot: '',
        metrics: {
          tokens: -1,
          parseTimeMs: 0,
          execTimeMs: 0
        },
        message: error.message
      };
    }
  }
};