"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Literal = void 0;
const Expression_1 = require("../Expression");
const Symbol_1 = require("../../interpreter/Symbol");
class Literal extends Expression_1.Expression {
    constructor(line, column, value, literalType) {
        super(line, column);
        this.value = value;
        this.literalType = literalType;
    }
    evaluate(interpreter, environment) {
        const typeInfo = {
            type: this.literalType,
            isArray: false,
            dimensions: 0
        };
        return new Symbol_1.Symbol('', this.value, typeInfo, this.line, this.column);
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode(`Literal\\n${this.value}`);
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        return nodeId;
    }
}
exports.Literal = Literal;
