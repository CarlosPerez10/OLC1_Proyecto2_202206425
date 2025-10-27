"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.While = void 0;
const Instruction_1 = require("../Instruction");
const Environment_1 = require("../../interpreter/Environment");
const Type_1 = require("../../types/Type");
class While extends Instruction_1.Instruction {
    constructor(line, column, condition, block) {
        super(line, column);
        this.condition = condition;
        this.block = block;
    }
    executeInstruction(interpreter, environment) {
        const whileEnv = new Environment_1.Environment(environment, 'while');
        while (true) {
            const conditionSymbol = this.condition.evaluate(interpreter, whileEnv);
            if (conditionSymbol.type.type !== Type_1.Type.BOOLEANO) {
                interpreter.addError('Semántico', `Condición de while debe ser booleana, se recibió ${conditionSymbol.type.type}.`, this.line, this.column);
                break;
            }
            if (!conditionSymbol.value) {
                break;
            }
            const result = interpreter.executeBlock(this.block, whileEnv, () => false);
            if (result?.type === Type_1.Type.BREAK) {
                break;
            }
            else if (result?.type === Type_1.Type.CONTINUE) {
                continue;
            }
            else if (result?.type === Type_1.Type.RETURN) {
                return result;
            }
        }
        return null;
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('While');
        const condNode = this.condition.toDot(dotGenerator);
        dotGenerator.addEdge(node, condNode);
        const bodyNode = dotGenerator.addNode('Body');
        dotGenerator.addEdge(node, bodyNode);
        this.block.forEach(instr => {
            const instrNode = instr.toDot(dotGenerator);
            dotGenerator.addEdge(bodyNode, instrNode);
        });
        return node;
    }
}
exports.While = While;
