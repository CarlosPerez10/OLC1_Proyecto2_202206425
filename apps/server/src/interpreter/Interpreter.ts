import { AstNode } from '../ast/AstNode';
import { Environment } from './Environment';
import { Instruction } from '../ast/Instruction';
import { DotGenerator } from '../reports/DotGenerator';

export interface Error {
  type: string;
  description: string;
  line: number;
  column: number;
}

export class Interpreter {
  public globalEnv: Environment;
  public output: string[];
  public errors: Error[];
  public currentFile: string;
  private dotGenerator: DotGenerator;

  constructor() {
    this.globalEnv = new Environment(null, 'global');
    this.output = [];
    this.errors = [];
    this.currentFile = '';
    this.dotGenerator = new DotGenerator();
  }

  public run(ast: Instruction[]): void {
    this.output = [];
    this.errors = [];
    this.dotGenerator = new DotGenerator();

    try {
      // Generar AST
      ast.forEach(instruction => {
        instruction.toDot(this.dotGenerator);
      });

      // Ejecutar instrucciones
      this.executeBlock(ast, this.globalEnv, () => false);
    } catch (error: any) {
      console.error('Error durante la ejecución:', error);
      this.addError('Ejecución', error.message || 'Error desconocido', 0, 0);
    }
  }

  public executeBlock(
    instructions: Instruction[],
    environment: Environment,
    shouldBreak: () => boolean
  ): any {
    for (const instruction of instructions) {
      if (shouldBreak()) {
        break;
      }

      try {
        const result = instruction.executeInstruction(this, environment);
        if (result) {
          return result;
        }
      } catch (error: any) {
        console.error('Error ejecutando instrucción:', error);
        this.addError('Ejecución', error.message || 'Error en instrucción', 0, 0);
      }
    }
    return null;
  }

  public addOutput(value: string): void {
    this.output.push(value);
  }

  public addError(type: string, description: string, line: number, column: number): void {
    this.errors.push({ type, description, line, column });
  }

  public getOutput(): string {
    return this.output.join('');
  }

  public getErrors(): Error[] {
    return this.errors;
  }

  public getSymbolTable(): Array<{
    id: string;
    type: string;
    value: any;
    line: number;
    column: number;
  }> {
    const symbols: Array<{
      id: string;
      type: string;
      value: any;
      line: number;
      column: number;
    }> = [];

    const collectSymbols = (env: Environment) => {
      const envSymbols = env.getAllSymbols();
      envSymbols.forEach(symbol => {
        symbols.push({
          id: symbol.id,
          type: symbol.type.type,
          value: symbol.value,
          line: symbol.line,
          column: symbol.column
        });
      });

      // Recorrer entornos hijos si es necesario
    };

    collectSymbols(this.globalEnv);
    return symbols;
  }

  public getAST(): string {
    return this.dotGenerator.getDot();
  }

  public setCurrentFile(filename: string): void {
    this.currentFile = filename;
  }
}
