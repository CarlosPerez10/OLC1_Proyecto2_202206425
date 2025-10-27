import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type, TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";
import { arithmeticTable } from "../../utils/TypeUtils";

export enum ArithmeticOp {
    PLUS,
    MINUS,
    TIMES,
    DIV,
    MOD,
    POW
}

export class Arithmetic extends Expression {
    constructor(
        line: number,
        column: number,
        private left: Expression,
        private right: Expression,
        private operator: ArithmeticOp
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

        if (arithmeticTable[leftIndex] && 
            arithmeticTable[leftIndex][rightIndex] !== undefined &&
            arithmeticTable[leftIndex][rightIndex] !== Type.NULL) {
            
            let result: any;
            const resultType = arithmeticTable[leftIndex][rightIndex];

            switch (this.operator) {
                case ArithmeticOp.PLUS:
                    result = leftSymbol.value + rightSymbol.value;
                    break;
                case ArithmeticOp.MINUS:
                    result = leftSymbol.value - rightSymbol.value;
                    break;
                case ArithmeticOp.TIMES:
                    result = leftSymbol.value * rightSymbol.value;
                    break;
                case ArithmeticOp.DIV:
                    if (rightSymbol.value === 0) {
                        interpreter.addError(
                            'Ejecución',
                            'División por cero.',
                            this.line,
                            this.column
                        );
                        throw new Error('División por cero.');
                    }
                    result = leftSymbol.value / rightSymbol.value;
                    break;
                case ArithmeticOp.MOD:
                    result = leftSymbol.value % rightSymbol.value;
                    break;
                case ArithmeticOp.POW:
                    result = Math.pow(leftSymbol.value, rightSymbol.value);
                    break;
                default:
                    result = 0;
            }

            const typeInfo: TypeInfo = { type: resultType, isArray: false, dimensions: 0 };
            return new Symbol('', result, typeInfo, this.line, this.column);
        } else {
            interpreter.addError(
                'Semántico',
                `Operación aritmética inválida entre ${leftType} y ${rightType}.`,
                this.line,
                this.column
            );
            throw new Error('Operación aritmética inválida.');
        }
    }

    private getOperatorSymbol(): string {
        switch (this.operator) {
            case ArithmeticOp.PLUS: return '+';
            case ArithmeticOp.MINUS: return '-';
            case ArithmeticOp.TIMES: return '*';
            case ArithmeticOp.DIV: return '/';
            case ArithmeticOp.MOD: return '%';
            case ArithmeticOp.POW: return '^';
            default: return '??';
        }
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const operatorSymbol = this.getOperatorSymbol();
        // ✅ addNode retorna el ID del nodo creado
        const nodeId = dot.addNode(`Aritmética\\n${operatorSymbol}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        // ✅ Conectar hijos
        const leftId = this.left.toDot(dot);
        const rightId = this.right.toDot(dot);
        dot.addEdge(nodeId, leftId);
        dot.addEdge(nodeId, rightId);

        return nodeId;
    }
}