import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { DotGenerator } from "../../reports/DotGenerator";

export class Print extends Instruction {
  constructor(
    line: number,
    column: number,
    private expression: Expression,
    private newLine: boolean
  ) {
    super(line, column);
  }

  public executeInstruction(interpreter: Interpreter, environment: Environment): void {
    const value = this.expression.evaluate(interpreter, environment);
    const output = String(value.value) + (this.newLine ? '\n' : '');
    interpreter.addOutput(output);
  }

  public toDot(dotGenerator: DotGenerator): string {
    const node = dotGenerator.addNode(this.newLine ? 'imprimirnl' : 'imprimir');
    const exprNode = this.expression.toDot(dotGenerator);
    dotGenerator.addEdge(node, exprNode);
    return node;
  }
}