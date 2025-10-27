"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.For = void 0;
const Instruction_1 = require("../Instruction");
const Environment_1 = require("../../interpreter/Environment");
const Type_1 = require("../../types/Type");
class For extends Instruction_1.Instruction {
    constructor(line, column, init, condition, update, block) {
        super(line, column);
        this.init = init;
        this.condition = condition;
        this.update = update;
        this.block = block;
    }
    executeInstruction(interpreter, environment) {
        const forEnv = new Environment_1.Environment(environment, 'for');
        this.init.executeInstruction(interpreter, forEnv);
        while (true) {
            const conditionSymbol = this.condition.evaluate(interpreter, forEnv);
            if (conditionSymbol.type.type !== Type_1.Type.BOOLEANO) {
                interpreter.addError('Semántico', `Condición de for debe ser booleana, se recibió ${conditionSymbol.type.type}.`, this.line, this.column);
                break;
            }
            if (!conditionSymbol.value) {
                break;
            }
            const result = interpreter.executeBlock(this.block, forEnv, () => false);
            if (result?.type === Type_1.Type.BREAK) {
                break;
            }
            else if (result?.type === Type_1.Type.CONTINUE) {
                this.update.executeInstruction(interpreter, forEnv);
                continue;
            }
            else if (result?.type === Type_1.Type.RETURN) {
                return result;
            }
            this.update.executeInstruction(interpreter, forEnv);
        }
        return null;
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('For');
        const initNode = this.init.toDot(dotGenerator);
        const condNode = this.condition.toDot(dotGenerator);
        const updateNode = this.update.toDot(dotGenerator);
        dotGenerator.addEdge(node, initNode);
        dotGenerator.addEdge(node, condNode);
        dotGenerator.addEdge(node, updateNode);
        const bodyNode = dotGenerator.addNode('Body');
        dotGenerator.addEdge(node, bodyNode);
        this.block.forEach(instr => {
            const instrNode = instr.toDot(dotGenerator);
            dotGenerator.addEdge(bodyNode, instrNode);
        });
        return node;
    }
}
exports.For = For;
