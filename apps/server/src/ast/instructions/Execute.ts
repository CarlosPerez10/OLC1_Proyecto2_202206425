import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { DotGenerator } from "../../reports/DotGenerator";

export class Execute extends Instruction {
    constructor(
        line: number,
        column: number,
        private callee: Expression
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        this.callee.evaluate(interpreter, environment);
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode('Execute');
        const calleeNode = this.callee.toDot(dotGenerator);
        dotGenerator.addEdge(node, calleeNode);
        return node;
    }
}