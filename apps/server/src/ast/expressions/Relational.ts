import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type, TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";
import { relationalTable } from "../../utils/TypeUtils";

export enum RelationalOp {
    EQ,
    NEQ,
    LT,
    GT,
    LTE,
    GTE
}

export class Relational extends Expression {
    constructor(
        line: number,
        column: number,
        private left: Expression,
        private right: Expression,
        private operator: RelationalOp
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const leftSymbol = this.left.evaluate(interpreter, environment);
        const rightSymbol = this.right.evaluate(interpreter, environment);
        
        const leftType = leftSymbol.type.type;
        const rightType = rightSymbol.type.type;

        const typeMap: { [key: string]: number } = {
            'entero': 0,
            'decimal': 1,
            'booleano': 2,
            'cadena': 3,
            'caracter': 4
        };

        const leftIndex = typeMap[leftType];
        const rightIndex = typeMap[rightType];

        if (relationalTable[leftIndex] && 
            relationalTable[leftIndex][rightIndex] !== undefined &&
            relationalTable[leftIndex][rightIndex] !== Type.NULL) {
            
            let result: boolean;

            switch (this.operator) {
                case RelationalOp.EQ:
                    result = leftSymbol.value == rightSymbol.value;
                    break;
                case RelationalOp.NEQ:
                    result = leftSymbol.value != rightSymbol.value;
                    break;
                case RelationalOp.LT:
                    result = leftSymbol.value < rightSymbol.value;
                    break;
                case RelationalOp.GT:
                    result = leftSymbol.value > rightSymbol.value;
                    break;
                case RelationalOp.LTE:
                    result = leftSymbol.value <= rightSymbol.value;
                    break;
                case RelationalOp.GTE:
                    result = leftSymbol.value >= rightSymbol.value;
                    break;
                default:
                    result = false;
            }

            const typeInfo: TypeInfo = { type: Type.BOOLEANO, isArray: false, dimensions: 0 };
            return new Symbol('', result, typeInfo, this.line, this.column);
        } else {
            interpreter.addError(
                'Semántico',
                `Operación relacional inválida entre ${leftType} y ${rightType}.`,
                this.line,
                this.column
            );
            throw new Error('Operación relacional inválida.');
        }
    }

    private getOperatorSymbol(): string {
        switch (this.operator) {
            case RelationalOp.EQ: return '==';
            case RelationalOp.NEQ: return '!=';
            case RelationalOp.LT: return '<';
            case RelationalOp.GT: return '>';
            case RelationalOp.LTE: return '<=';
            case RelationalOp.GTE: return '>=';
            default: return '??';
        }
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const operatorSymbol = this.getOperatorSymbol();
        const nodeId = dot.addNode(`Relacional\\n${operatorSymbol}`);
        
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