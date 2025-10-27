"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logical = exports.LogicalOp = void 0;
const Expression_1 = require("../Expression");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
var LogicalOp;
(function (LogicalOp) {
    LogicalOp[LogicalOp["AND"] = 0] = "AND";
    LogicalOp[LogicalOp["OR"] = 1] = "OR";
})(LogicalOp || (exports.LogicalOp = LogicalOp = {}));
class Logical extends Expression_1.Expression {
    constructor(line, column, left, right, operator) {
        super(line, column);
        this.left = left;
        this.right = right;
        this.operator = operator;
    }
    evaluate(interpreter, environment) {
        const leftSymbol = this.left.evaluate(interpreter, environment);
        if (leftSymbol.type.type !== Type_1.Type.BOOLEANO) {
            interpreter.addError('Semántico', `Operación lógica requiere operandos booleanos.`, this.line, this.column);
            throw new Error('Operación lógica inválida.');
        }
        if (this.operator === LogicalOp.AND && !leftSymbol.value) {
            const typeInfo = { type: Type_1.Type.BOOLEANO, isArray: false, dimensions: 0 };
            return new Symbol_1.Symbol('', false, typeInfo, this.line, this.column);
        }
        if (this.operator === LogicalOp.OR && leftSymbol.value) {
            const typeInfo = { type: Type_1.Type.BOOLEANO, isArray: false, dimensions: 0 };
            return new Symbol_1.Symbol('', true, typeInfo, this.line, this.column);
        }
        const rightSymbol = this.right.evaluate(interpreter, environment);
        if (rightSymbol.type.type !== Type_1.Type.BOOLEANO) {
            interpreter.addError('Semántico', `Operación lógica requiere operandos booleanos.`, this.line, this.column);
            throw new Error('Operación lógica inválida.');
        }
        let result;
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
        const typeInfo = { type: Type_1.Type.BOOLEANO, isArray: false, dimensions: 0 };
        return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
    }
    getOperatorSymbol() {
        switch (this.operator) {
            case LogicalOp.AND: return '&&';
            case LogicalOp.OR: return '||';
            default: return '??';
        }
    }
    toDot(dot, parent) {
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
exports.Logical = Logical;
