"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArrayLiteral = void 0;
const Expression_1 = require("../Expression");
class ArrayLiteral extends Expression_1.Expression {
    constructor(line, column, elements) {
        super(line, column);
        this.elements = elements;
    }
    evaluate(interpreter, environment) {
        throw new Error("ArrayLiteral.evaluate not implemented");
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode('Array');
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        this.elements.forEach(elem => {
            const elemId = elem.toDot(dot);
            dot.addEdge(nodeId, elemId);
        });
        return nodeId;
    }
}
exports.ArrayLiteral = ArrayLiteral;
