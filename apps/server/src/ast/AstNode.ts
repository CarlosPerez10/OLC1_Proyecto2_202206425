import { Environment } from '../interpreter/Environment';
import { Interpreter } from '../interpreter/Interpreter';

export abstract class AstNode {
  constructor(
    public line: number,
    public column: number
  ) {}

  abstract execute(env: Environment, interpreter: Interpreter): any;
}