import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export class Call extends Expression {
    constructor(
        line: number,
        column: number,
        private callee: Expression,
        private args: Expression[]
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        throw new Error("Call.evaluate not implemented");
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode('Call');
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const calleeId = this.callee.toDot(dot);
        dot.addEdge(nodeId, calleeId);

        this.args.forEach(arg => {
            const argId = arg.toDot(dot);
            dot.addEdge(nodeId, argId);
        });

        return nodeId;
    }
}