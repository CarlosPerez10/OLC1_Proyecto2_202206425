import { Symbol, FunctionSymbol } from './Symbol';

export class Environment {
  private variables: Map<string, Symbol>;
  private functions: Map<string, FunctionSymbol>;
  public parent: Environment | null;
  public name: string;

  constructor(parent: Environment | null, name: string) {
    this.variables = new Map();
    this.functions = new Map();
    this.parent = parent;
    this.name = name;
  }

  public setVariable(symbol: Symbol): void {
    this.variables.set(symbol.id, symbol);
  }

  public getVariable(id: string): Symbol | undefined {
    const symbol = this.variables.get(id);
    if (symbol) {
      return symbol;
    }
    if (this.parent) {
      return this.parent.getVariable(id);
    }
    return undefined;
  }

  public updateVariable(id: string, value: any): boolean {
    if (this.variables.has(id)) {
      const symbol = this.variables.get(id)!;
      symbol.value = value;
      return true;
    }
    if (this.parent) {
      return this.parent.updateVariable(id, value);
    }
    return false;
  }

  public setFunction(func: FunctionSymbol): void {
    this.functions.set(func.id, func);
  }

  public getFunction(id: string): FunctionSymbol | undefined {
    const func = this.functions.get(id);
    if (func) {
      return func;
    }
    if (this.parent) {
      return this.parent.getFunction(id);
    }
    return undefined;
  }

  public getAllSymbols(): Symbol[] {
    return Array.from(this.variables.values());
  }

  public getAllFunctions(): FunctionSymbol[] {
    return Array.from(this.functions.values());
  }
}