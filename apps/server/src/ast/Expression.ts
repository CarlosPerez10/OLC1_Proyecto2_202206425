import { AstNode } from './AstNode';
import { Environment } from '../interpreter/Environment';
import { Interpreter } from '../interpreter/Interpreter';
import { Symbol } from '../interpreter/Symbol';
import { DotGenerator } from '../reports/DotGenerator';

export abstract class Expression extends AstNode {
  constructor(line: number, column: number) {
    super(line, column);
  }

  execute(env: Environment, interpreter: Interpreter): any {
    return this.evaluate(interpreter, env);
  }
  
  abstract evaluate(interpreter: Interpreter, env: Environment): Symbol;
  abstract toDot(generator: DotGenerator): string;
}