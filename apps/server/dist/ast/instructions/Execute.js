"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Execute = void 0;
const Instruction_1 = require("../Instruction");
class Execute extends Instruction_1.Instruction {
    constructor(line, column, callee) {
        super(line, column);
        this.callee = callee;
    }
    executeInstruction(interpreter, environment) {
        this.callee.evaluate(interpreter, environment);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('Execute');
        const calleeNode = this.callee.toDot(dotGenerator);
        dotGenerator.addEdge(node, calleeNode);
        return node;
    }
}
exports.Execute = Execute;
