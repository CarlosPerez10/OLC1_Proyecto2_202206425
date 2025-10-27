import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class Return extends Instruction {
    constructor(
        line: number,
        column: number,
        private expression: Expression | null
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): any {
        if (this.expression) {
            const value = this.expression.evaluate(interpreter, environment).value;
            return { type: Type.RETURN, value };
        }
        return { type: Type.RETURN, value: null };
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode('Return');
        
        if (this.expression) {
            const exprNode = this.expression.toDot(dotGenerator);
            dotGenerator.addEdge(node, exprNode);
        }

        return node;
    }
}