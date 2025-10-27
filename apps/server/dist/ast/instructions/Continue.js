"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Continue = void 0;
const Instruction_1 = require("../Instruction");
const Type_1 = require("../../types/Type");
class Continue extends Instruction_1.Instruction {
    constructor(line, column) {
        super(line, column);
    }
    executeInstruction(interpreter, environment) {
        return { type: Type_1.Type.CONTINUE };
    }
    toDot(dotGenerator) {
        return dotGenerator.addNode('Continue');
    }
}
exports.Continue = Continue;
