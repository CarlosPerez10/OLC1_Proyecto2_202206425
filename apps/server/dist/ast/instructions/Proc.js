"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Proc = void 0;
const Instruction_1 = require("../Instruction");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
class Proc extends Instruction_1.Instruction {
    constructor(line, column, id, params, block) {
        super(line, column);
        this.id = id;
        this.params = params;
        this.block = block;
    }
    executeInstruction(interpreter, environment) {
        if (environment.getFunction(this.id)) {
            interpreter.addError('Semántico', `Procedimiento '${this.id}' ya declarado.`, this.line, this.column);
            return;
        }
        const procSymbol = new Symbol_1.FunctionSymbol(this.id, { type: Type_1.Type.VOID, isArray: false, dimensions: 0 }, this.params, this.block, this.line, this.column);
        environment.setFunction(procSymbol);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(`Procedure: ${this.id}`);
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
exports.Proc = Proc;
