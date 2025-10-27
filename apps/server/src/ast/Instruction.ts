import { AstNode } from './AstNode';
import { Environment } from '../interpreter/Environment';
import { Interpreter } from '../interpreter/Interpreter';
import { DotGenerator } from '../reports/DotGenerator';

export abstract class Instruction extends AstNode {
  constructor(line: number, column: number) {
    super(line, column);
  }

  execute(env: Environment, interpreter: Interpreter): any {
    return this.executeInstruction(interpreter, env);
  }

  abstract executeInstruction(interpreter: Interpreter, env: Environment): any;
  abstract toDot(generator: DotGenerator): string;
}