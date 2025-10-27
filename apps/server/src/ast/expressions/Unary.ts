import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type, TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export enum UnaryOp {
    NOT,
    MINUS
}

export class Unary extends Expression {
    constructor(
        line: number,
        column: number,
        private expr: Expression,
        private operator: UnaryOp
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const exprSymbol = this.expr.evaluate(interpreter, environment);
        
        let result: any;
        let resultType: Type;

        switch (this.operator) {
            case UnaryOp.NOT:
                if (exprSymbol.type.type !== Type.BOOLEANO) {
                    interpreter.addError(
                        'Semántico',
                        `Operador '!' requiere un operando booleano.`,
                        this.line,
                        this.column
                    );
                    throw new Error('Operador NOT inválido.');
                }
                result = !exprSymbol.value;
                resultType = Type.BOOLEANO;
                break;
            
            case UnaryOp.MINUS:
                if (exprSymbol.type.type !== Type.ENTERO && exprSymbol.type.type !== Type.DECIMAL) {
                    interpreter.addError(
                        'Semántico',
                        `Operador '-' requiere un operando numérico.`,
                        this.line,
                        this.column
                    );
                    throw new Error('Operador MINUS inválido.');
                }
                result = -exprSymbol.value;
                resultType = exprSymbol.type.type;
                break;
            
            default:
                result = 0;
                resultType = Type.ENTERO;
        }

        const typeInfo: TypeInfo = { type: resultType, isArray: false, dimensions: 0 };
        return new Symbol('', result, typeInfo, this.line, this.column);
    }

    private getOperatorSymbol(): string {
        switch (this.operator) {
            case UnaryOp.NOT: return '!';
            case UnaryOp.MINUS: return '-';
            default: return '??';
        }
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const operatorSymbol = this.getOperatorSymbol();
        const nodeId = dot.addNode(`Unario\\n${operatorSymbol}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        const exprId = this.expr.toDot(dot);
        dot.addEdge(nodeId, exprId);

        return nodeId;
    }
}