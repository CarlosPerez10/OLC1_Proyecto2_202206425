"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ternary = void 0;
const Expression_1 = require("../Expression");
class Ternary extends Expression_1.Expression {
    constructor(line, column, condition, trueExpr, falseExpr) {
        super(line, column);
        this.condition = condition;
        this.trueExpr = trueExpr;
        this.falseExpr = falseExpr;
    }
    evaluate(interpreter, environment) {
        const condSymbol = this.condition.evaluate(interpreter, environment);
        if (condSymbol.value) {
            return this.trueExpr.evaluate(interpreter, environment);
        }
        else {
            return this.falseExpr.evaluate(interpreter, environment);
        }
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode('Ternary\\n?:');
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        const condId = this.condition.toDot(dot);
        const trueId = this.trueExpr.toDot(dot);
        const falseId = this.falseExpr.toDot(dot);
        dot.addEdge(nodeId, condId);
        dot.addEdge(nodeId, trueId);
        dot.addEdge(nodeId, falseId);
        return nodeId;
    }
}
exports.Ternary = Ternary;
