"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Func = void 0;
const Instruction_1 = require("../Instruction");
const Symbol_1 = require("../../interpreter/Symbol");
class Func extends Instruction_1.Instruction {
    constructor(line, column, returnType, id, params, block) {
        super(line, column);
        this.returnType = returnType;
        this.id = id;
        this.params = params;
        this.block = block;
    }
    executeInstruction(interpreter, environment) {
        if (environment.getFunction(this.id)) {
            interpreter.addError('Semántico', `Función '${this.id}' ya declarada.`, this.line, this.column);
            return;
        }
        const funcSymbol = new Symbol_1.FunctionSymbol(this.id, this.returnType, this.params, this.block, this.line, this.column);
        environment.setFunction(funcSymbol);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(`Function: ${this.id}`);
        const paramsNode = dotGenerator.addNode('Parameters');
        dotGenerator.addEdge(node, paramsNode);
        this.params.forEach(param => {
            const paramNode = dotGenerator.addNode(`${param.id}: ${param.type.type}`);
            dotGenerator.addEdge(paramsNode, paramNode);
        });
        const bodyNode = dotGenerator.addNode('Body');
        dotGenerator.addEdge(node, bodyNode);
        this.block.forEach(instr => {
            const instrNode = instr.toDot(dotGenerator);
            dotGenerator.addEdge(bodyNode, instrNode);
        });
        return node;
    }
}
exports.Func = Func;
