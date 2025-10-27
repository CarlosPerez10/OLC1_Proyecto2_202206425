import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export class ArrayAccess extends Expression {
    constructor(
        line: number,
        column: number,
        private array: Expression,
        private indices: Expression[]
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        throw new Error("ArrayAccess.evaluate not implemented");
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode('ArrayAccess');
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const arrayId = this.array.toDot(dot);
        dot.addEdge(nodeId, arrayId);

        this.indices.forEach(index => {
            const indexId = index.toDot(dot);
            dot.addEdge(nodeId, indexId);
        });

        return nodeId;
    }
}