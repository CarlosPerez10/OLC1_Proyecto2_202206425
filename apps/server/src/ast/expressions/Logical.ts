import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type, TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export enum LogicalOp {
    AND,
    OR
}

export class Logical extends Expression {
    constructor(
        line: number,
        column: number,
        private left: Expression,
        private right: Expression,
        private operator: LogicalOp
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const leftSymbol = this.left.evaluate(interpreter, environment);
        
        if (leftSymbol.type.type !== Type.BOOLEANO) {
            interpreter.addError(
                'Semántico',
                `Operación lógica requiere operandos booleanos.`,
                this.line,
                this.column
            );
            throw new Error('Operación lógica inválida.');
        }

        if (this.operator === LogicalOp.AND && !leftSymbol.value) {
            const typeInfo: TypeInfo = { type: Type.BOOLEANO, isArray: false, dimensions: 0 };
            return new Symbol('', false, typeInfo, this.line, this.column);
        }
        
        if (this.operator === LogicalOp.OR && leftSymbol.value) {
            const typeInfo: TypeInfo = { type: Type.BOOLEANO, isArray: false, dimensions: 0 };
            return new Symbol('', true, typeInfo, this.line, this.column);
        }

        const rightSymbol = this.right.evaluate(interpreter, environment);
        
        if (rightSymbol.type.type !== Type.BOOLEANO) {
            interpreter.addError(
                'Semántico',
                `Operación lógica requiere operandos booleanos.`,
                this.line,
                this.column
            );
            throw new Error('Operación lógica inválida.');
        }

        let result: boolean;
        
        switch (this.operator) {
            case LogicalOp.AND:
                result = leftSymbol.value && rightSymbol.value;
                break;
            case LogicalOp.OR:
                result = leftSymbol.value || rightSymbol.value;
                break;
            default:
                result = false;
        }

        const typeInfo: TypeInfo = { type: Type.BOOLEANO, isArray: false, dimensions: 0 };
        return new Symbol('', result, typeInfo, this.line, this.column);
    }

    private getOperatorSymbol(): string {
        switch (this.operator) {
            case LogicalOp.AND: return '&&';
            case LogicalOp.OR: return '||';
            default: return '??';
        }
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const operatorSymbol = this.getOperatorSymbol();
        const nodeId = dot.addNode(`Lógico\\n${operatorSymbol}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const leftId = this.left.toDot(dot);
        const rightId = this.right.toDot(dot);
        dot.addEdge(nodeId, leftId);
        dot.addEdge(nodeId, rightId);

        return nodeId;
    }
}