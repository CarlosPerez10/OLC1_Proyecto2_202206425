"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoUntil = void 0;
const Instruction_1 = require("../Instruction");
const Environment_1 = require("../../interpreter/Environment");
const Type_1 = require("../../types/Type");
class DoUntil extends Instruction_1.Instruction {
    constructor(line, column, block, condition) {
        super(line, column);
        this.block = block;
        this.condition = condition;
    }
    executeInstruction(interpreter, environment) {
        const doEnv = new Environment_1.Environment(environment, 'do-until');
        do {
            const result = interpreter.executeBlock(this.block, doEnv, () => false);
            if (result?.type === Type_1.Type.BREAK) {
                break;
            }
            else if (result?.type === Type_1.Type.CONTINUE) {
                // Continue to condition check
            }
            else if (result?.type === Type_1.Type.RETURN) {
                return result;
            }
            const conditionSymbol = this.condition.evaluate(interpreter, doEnv);
            if (conditionSymbol.type.type !== Type_1.Type.BOOLEANO) {
                interpreter.addError('Semántico', `Condición de do-until debe ser booleana, se recibió ${conditionSymbol.type.type}.`, this.line, this.column);
                break;
            }
            if (conditionSymbol.value) {
                break;
            }
        } while (true);
        return null;
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('DoUntil');
        const bodyNode = dotGenerator.addNode('Body');
        dotGenerator.addEdge(node, bodyNode);
        this.block.forEach(instr => {
            const instrNode = instr.toDot(dotGenerator);
            dotGenerator.addEdge(bodyNode, instrNode);
        });
        const condNode = this.condition.toDot(dotGenerator);
        dotGenerator.addEdge(node, condNode);
        return node;
    }
}
exports.DoUntil = DoUntil;
