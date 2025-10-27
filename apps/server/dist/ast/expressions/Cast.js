"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cast = void 0;
const Expression_1 = require("../Expression");
class Cast extends Expression_1.Expression {
    constructor(line, column, targetType, expr) {
        super(line, column);
        this.targetType = targetType;
        this.expr = expr;
    }
    evaluate(interpreter, environment) {
        throw new Error("Cast.evaluate not implemented");
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode(`Cast\\n${this.targetType.type}`);
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        const exprId = this.expr.toDot(dot);
        dot.addEdge(nodeId, exprId);
        return nodeId;
    }
}
exports.Cast = Cast;
