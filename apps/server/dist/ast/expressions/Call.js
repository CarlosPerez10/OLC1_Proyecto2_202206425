"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Call = void 0;
const Expression_1 = require("../Expression");
class Call extends Expression_1.Expression {
    constructor(line, column, callee, args) {
        super(line, column);
        this.callee = callee;
        this.args = args;
    }
    evaluate(interpreter, environment) {
        throw new Error("Call.evaluate not implemented");
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode('Call');
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        const calleeId = this.callee.toDot(dot);
        dot.addEdge(nodeId, calleeId);
        this.args.forEach(arg => {
            const argId = arg.toDot(dot);
            dot.addEdge(nodeId, argId);
        });
        return nodeId;
    }
}
exports.Call = Call;
