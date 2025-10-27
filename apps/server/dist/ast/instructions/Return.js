"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Return = void 0;
const Instruction_1 = require("../Instruction");
const Type_1 = require("../../types/Type");
class Return extends Instruction_1.Instruction {
    constructor(line, column, expression) {
        super(line, column);
        this.expression = expression;
    }
    executeInstruction(interpreter, environment) {
        if (this.expression) {
            const value = this.expression.evaluate(interpreter, environment).value;
            return { type: Type_1.Type.RETURN, value };
        }
        return { type: Type_1.Type.RETURN, value: null };
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('Return');
        if (this.expression) {
            const exprNode = this.expression.toDot(dotGenerator);
            dotGenerator.addEdge(node, exprNode);
        }
        return node;
    }
}
exports.Return = Return;
