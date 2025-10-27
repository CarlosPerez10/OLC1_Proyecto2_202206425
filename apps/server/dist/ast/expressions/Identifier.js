"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Identifier = void 0;
const Expression_1 = require("../Expression");
class Identifier extends Expression_1.Expression {
    constructor(line, column, id) {
        super(line, column);
        this.id = id;
    }
    evaluate(interpreter, environment) {
        const symbol = environment.getVariable(this.id);
        if (!symbol) {
            interpreter.addError('Semántico', `Variable '${this.id}' no declarada.`, this.line, this.column);
            throw new Error(`Variable '${this.id}' no declarada.`);
        }
        return symbol;
    }
    toDot(dot, parent) {
        const nodeId = dot.addNode(`ID: ${this.id}`);
        if (parent) {
            dot.addEdge(parent, nodeId);
        }
        return nodeId;
    }
}
exports.Identifier = Identifier;
