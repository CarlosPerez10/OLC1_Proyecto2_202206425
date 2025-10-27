"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Relational = exports.RelationalOp = void 0;
const Expression_1 = require("../Expression");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
const TypeUtils_1 = require("../../utils/TypeUtils");
var RelationalOp;
(function (RelationalOp) {
    RelationalOp[RelationalOp["EQ"] = 0] = "EQ";
    RelationalOp[RelationalOp["NEQ"] = 1] = "NEQ";
    RelationalOp[RelationalOp["LT"] = 2] = "LT";
    RelationalOp[RelationalOp["GT"] = 3] = "GT";
    RelationalOp[RelationalOp["LTE"] = 4] = "LTE";
    RelationalOp[RelationalOp["GTE"] = 5] = "GTE";
})(RelationalOp || (exports.RelationalOp = RelationalOp = {}));
class Relational extends Expression_1.Expression {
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
        if (TypeUtils_1.relationalTable[leftIndex] &&
            TypeUtils_1.relationalTable[leftIndex][rightIndex] !== undefined &&
            TypeUtils_1.relationalTable[leftIndex][rightIndex] !== Type_1.Type.NULL) {
            let result;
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
            const typeInfo = { type: Type_1.Type.BOOLEANO, isArray: false, dimensions: 0 };
            return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
        }
        else {
            interpreter.addError('Semántico', `Operación relacional inválida entre ${leftType} y ${rightType}.`, this.line, this.column);
            throw new Error('Operación relacional inválida.');
        }
    }
    getOperatorSymbol() {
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
    toDot(dot, parent) {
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
exports.Relational = Relational;
