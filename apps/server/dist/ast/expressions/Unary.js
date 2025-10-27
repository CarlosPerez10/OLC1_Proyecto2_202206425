"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Unary = exports.UnaryOp = void 0;
const Expression_1 = require("../Expression");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
var UnaryOp;
(function (UnaryOp) {
    UnaryOp[UnaryOp["NOT"] = 0] = "NOT";
    UnaryOp[UnaryOp["MINUS"] = 1] = "MINUS";
})(UnaryOp || (exports.UnaryOp = UnaryOp = {}));
class Unary extends Expression_1.Expression {
    constructor(line, column, expr, operator) {
        super(line, column);
        this.expr = expr;
        this.operator = operator;
    }
    evaluate(interpreter, environment) {
        const exprSymbol = this.expr.evaluate(interpreter, environment);
        let result;
        let resultType;
        switch (this.operator) {
            case UnaryOp.NOT:
                if (exprSymbol.type.type !== Type_1.Type.BOOLEANO) {
                    interpreter.addError('Semántico', `Operador '!' requiere un operando booleano.`, this.line, this.column);
                    throw new Error('Operador NOT inválido.');
                }
                result = !exprSymbol.value;
                resultType = Type_1.Type.BOOLEANO;
                break;
            case UnaryOp.MINUS:
                if (exprSymbol.type.type !== Type_1.Type.ENTERO && exprSymbol.type.type !== Type_1.Type.DECIMAL) {
                    interpreter.addError('Semántico', `Operador '-' requiere un operando numérico.`, this.line, this.column);
                    throw new Error('Operador MINUS inválido.');
                }
                result = -exprSymbol.value;
                resultType = exprSymbol.type.type;
                break;
            default:
                result = 0;
                resultType = Type_1.Type.ENTERO;
        }
        const typeInfo = { type: resultType, isArray: false, dimensions: 0 };
        return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
    }
    getOperatorSymbol() {
        switch (this.operator) {
            case UnaryOp.NOT: return '!';
            case UnaryOp.MINUS: return '-';
            default: return '??';
        }
    }
    toDot(dot, parent) {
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
exports.Unary = Unary;
