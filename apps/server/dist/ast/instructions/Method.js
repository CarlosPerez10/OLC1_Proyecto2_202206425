"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Method = void 0;
const Instruction_1 = require("../Instruction");
class Method extends Instruction_1.Instruction {
    constructor(line, column, objectId, methodName, block) {
        super(line, column);
        this.objectId = objectId;
        this.methodName = methodName;
        this.block = block;
    }
    executeInstruction(interpreter, environment) {
        // Implementación de métodos de objetos
        interpreter.addError('Semántico', 'Métodos de objetos no implementados completamente.', this.line, this.column);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(`Method: ${this.objectId}.${this.methodName}`);
        return node;
    }
}
exports.Method = Method;
