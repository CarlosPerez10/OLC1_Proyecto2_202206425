export class CompilerError {
  constructor(
    public type: 'Léxico' | 'Sintáctico' | 'Semántico' | 'Ejecución',
    public message: string,
    public line: number,
    public column: number,
    public file: string
  ) {}
}
