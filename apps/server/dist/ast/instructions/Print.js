"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Print = void 0;
const Instruction_1 = require("../Instruction");
class Print extends Instruction_1.Instruction {
    constructor(line, column, expression, newLine) {
        super(line, column);
        this.expression = expression;
        this.newLine = newLine;
    }
    executeInstruction(interpreter, environment) {
        const value = this.expression.evaluate(interpreter, environment);
        const output = String(value.value) + (this.newLine ? '\n' : '');
        interpreter.addOutput(output);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(this.newLine ? 'imprimirnl' : 'imprimir');
        const exprNode = this.expression.toDot(dotGenerator);
        dotGenerator.addEdge(node, exprNode);
        return node;
    }
}
exports.Print = Print;
