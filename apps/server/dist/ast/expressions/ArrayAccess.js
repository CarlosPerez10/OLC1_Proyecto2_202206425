"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArrayAccess = void 0;
const Expression_1 = require("../Expression");
class ArrayAccess extends Expression_1.Expression {
    constructor(line, column, array, indices) {
        super(line, column);
        this.array = array;
        this.indices = indices;
    }
    evaluate(interpreter, environment) {
        throw new Error("ArrayAccess.evaluate not implemented");
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode('ArrayAccess');
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        const arrayId = this.array.toDot(dot);
        dot.addEdge(nodeId, arrayId);
        this.indices.forEach(index => {
            const indexId = index.toDot(dot);
            dot.addEdge(nodeId, indexId);
        });
        return nodeId;
    }
}
exports.ArrayAccess = ArrayAccess;
