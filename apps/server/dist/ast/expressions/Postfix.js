"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Postfix = exports.PostfixOp = void 0;
const Expression_1 = require("../Expression");
var PostfixOp;
(function (PostfixOp) {
    PostfixOp[PostfixOp["INC"] = 0] = "INC";
    PostfixOp[PostfixOp["DEC"] = 1] = "DEC";
})(PostfixOp || (exports.PostfixOp = PostfixOp = {}));
class Postfix extends Expression_1.Expression {
    constructor(line, column, expr, operator) {
        super(line, column);
        this.expr = expr;
        this.operator = operator;
    }
    evaluate(interpreter, environment) {
        throw new Error("Postfix.evaluate not implemented");
    }
    getOperatorSymbol() {
        switch (this.operator) {
            case PostfixOp.INC: return '++';
            case PostfixOp.DEC: return '--';
            default: return '??';
        }
    }
    toDot(dot, parent) {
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
exports.Postfix = Postfix;
