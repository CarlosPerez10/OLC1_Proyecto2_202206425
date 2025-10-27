"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Instruction = void 0;
const AstNode_1 = require("./AstNode");
class Instruction extends AstNode_1.AstNode {
    constructor(line, column) {
        super(line, column);
    }
    execute(env, interpreter) {
        return this.executeInstruction(interpreter, env);
    }
}
exports.Instruction = Instruction;
