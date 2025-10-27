"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.If = void 0;
const Instruction_1 = require("../Instruction");
const Environment_1 = require("../../interpreter/Environment");
const Type_1 = require("../../types/Type");
class If extends Instruction_1.Instruction {
    constructor(line, column, condition, thenBlock, elseBlock) {
        super(line, column);
        this.condition = condition;
        this.thenBlock = thenBlock;
        this.elseBlock = elseBlock;
    }
    executeInstruction(interpreter, environment) {
        const conditionSymbol = this.condition.evaluate(interpreter, environment);
        if (conditionSymbol.type.type !== Type_1.Type.BOOLEANO) {
            interpreter.addError('Semántico', `Condición debe ser de tipo booleano, se recibió ${conditionSymbol.type.type}.`, this.line, this.column);
            return;
        }
        const ifEnv = new Environment_1.Environment(environment, 'if');
        if (conditionSymbol.value) {
            return interpreter.executeBlock(this.thenBlock, ifEnv, () => false);
        }
        else if (this.elseBlock) {
            return interpreter.executeBlock(this.elseBlock, ifEnv, () => false);
        }
        return null;
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('If');
        const condNode = this.condition.toDot(dotGenerator);
        dotGenerator.addEdge(node, condNode);
        const thenNode = dotGenerator.addNode('Then');
        dotGenerator.addEdge(node, thenNode);
        this.thenBlock.forEach(instr => {
            const instrNode = instr.toDot(dotGenerator);
            dotGenerator.addEdge(thenNode, instrNode);
        });
        if (this.elseBlock) {
            const elseNode = dotGenerator.addNode('Else');
            dotGenerator.addEdge(node, elseNode);
            this.elseBlock.forEach(instr => {
                const instrNode = instr.toDot(dotGenerator);
                dotGenerator.addEdge(elseNode, instrNode);
            });
        }
        return node;
    }
}
exports.If = If;
