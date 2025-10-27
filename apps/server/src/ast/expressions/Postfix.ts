import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export enum PostfixOp {
    INC,
    DEC
}

export class Postfix extends Expression {
    constructor(
        line: number,
        column: number,
        private expr: Expression,
        private operator: PostfixOp
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        throw new Error("Postfix.evaluate not implemented");
    }

    private getOperatorSymbol(): string {
        switch (this.operator) {
            case PostfixOp.INC: return '++';
            case PostfixOp.DEC: return '--';
            default: return '??';
        }
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const operatorSymbol = this.getOperatorSymbol();
        const nodeId = dot.addNode(`Postfix\\n${operatorSymbol}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const exprId = this.expr.toDot(dot);
        dot.addEdge(nodeId, exprId);

        return nodeId;
    }
}