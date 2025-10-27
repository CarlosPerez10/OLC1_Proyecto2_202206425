import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export class ArrayLiteral extends Expression {
    constructor(
        line: number,
        column: number,
        private elements: Expression[]
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        throw new Error("ArrayLiteral.evaluate not implemented");
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode('Array');
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        this.elements.forEach(elem => {
            const elemId = elem.toDot(dot);
            dot.addEdge(nodeId, elemId);
        });

        return nodeId;
    }
}