"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Arithmetic = exports.ArithmeticOp = void 0;
const Expression_1 = require("../Expression");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
const TypeUtils_1 = require("../../utils/TypeUtils");
var ArithmeticOp;
(function (ArithmeticOp) {
    ArithmeticOp[ArithmeticOp["PLUS"] = 0] = "PLUS";
    ArithmeticOp[ArithmeticOp["MINUS"] = 1] = "MINUS";
    ArithmeticOp[ArithmeticOp["TIMES"] = 2] = "TIMES";
    ArithmeticOp[ArithmeticOp["DIV"] = 3] = "DIV";
    ArithmeticOp[ArithmeticOp["MOD"] = 4] = "MOD";
    ArithmeticOp[ArithmeticOp["POW"] = 5] = "POW";
})(ArithmeticOp || (exports.ArithmeticOp = ArithmeticOp = {}));
class Arithmetic extends Expression_1.Expression {
    constructor(line, column, left, right, operator) {
        super(line, column);
        this.left = left;
        this.right = right;
        this.operator = operator;
    }
    evaluate(interpreter, environment) {
        const leftSymbol = this.left.evaluate(interpreter, environment);
        const rightSymbol = this.right.evaluate(interpreter, environment);
        const leftType = leftSymbol.type.type;
        const rightType = rightSymbol.type.type;
        const typeMap = {
            'entero': 0,
            'decimal': 1,
            'booleano': 2,
            'cadena': 3,
            'caracter': 4
        };
        const leftIndex = typeMap[leftType];
        const rightIndex = typeMap[rightType];
        if (TypeUtils_1.arithmeticTable[leftIndex] &&
            TypeUtils_1.arithmeticTable[leftIndex][rightIndex] !== undefined &&
            TypeUtils_1.arithmeticTable[leftIndex][rightIndex] !== Type_1.Type.NULL) {
            let result;
            const resultType = TypeUtils_1.arithmeticTable[leftIndex][rightIndex];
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
                        interpreter.addError('Ejecución', 'División por cero.', this.line, this.column);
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
            const typeInfo = { type: resultType, isArray: false, dimensions: 0 };
            return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
        }
        else {
            interpreter.addError('Semántico', `Operación aritmética inválida entre ${leftType} y ${rightType}.`, this.line, this.column);
            throw new Error('Operación aritmética inválida.');
        }
    }
    getOperatorSymbol() {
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
    toDot(dot, parent) {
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
exports.Arithmetic = Arithmetic;
