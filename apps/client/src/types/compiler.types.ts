export interface FileContent {
  name: string;
  content: string;
}

export interface CompilerOptions {
  maxExecMs?: number;
  emitAstDot?: boolean;
}

export interface CompilerRequest {
  files: FileContent[];
  main: string;
  stdin?: string;
  options?: CompilerOptions;
}

export interface CompilerError {
  type: string;
  description: string;
  line: number;
  column: number;
  file: string;
}

export interface Symbol {
  id: string;
  type: string;
  value: any;
  line: number;
  column: number;
}

export interface CompilerMetrics {
  tokens: number;
  parseTimeMs: number;
  execTimeMs: number;
}

export interface CompilerResponse {
  success: boolean;
  stdout: string;
  errors: CompilerError[];
  symbols: Symbol[];
  astDot: string;
  metrics: CompilerMetrics;
  message?: string;
}