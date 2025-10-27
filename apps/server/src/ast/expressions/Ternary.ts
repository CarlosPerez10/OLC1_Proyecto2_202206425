import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export class Ternary extends Expression {
    constructor(
        line: number,
        column: number,
        private condition: Expression,
        private trueExpr: Expression,
        private falseExpr: Expression
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const condSymbol = this.condition.evaluate(interpreter, environment);
        
        if (condSymbol.value) {
            return this.trueExpr.evaluate(interpreter, environment);
        } else {
            return this.falseExpr.evaluate(interpreter, environment);
        }
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode('Ternary\\n?:');
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const condId = this.condition.toDot(dot);
        const trueId = this.trueExpr.toDot(dot);
        const falseId = this.falseExpr.toDot(dot);
        
        dot.addEdge(nodeId, condId);
        dot.addEdge(nodeId, trueId);
        dot.addEdge(nodeId, falseId);

        return nodeId;
    }
}