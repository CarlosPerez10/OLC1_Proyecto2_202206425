import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class Cast extends Expression {
    constructor(
        line: number,
        column: number,
        private targetType: TypeInfo,
        private expr: Expression
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        throw new Error("Cast.evaluate not implemented");
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode(`Cast\\n${this.targetType.type}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const exprId = this.expr.toDot(dot);
        dot.addEdge(nodeId, exprId);

        return nodeId;
    }
}