import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class For extends Instruction {
    constructor(
        line: number,
        column: number,
        private init: Instruction,
        private condition: Expression,
        private update: Instruction,
        private block: Instruction[]
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): any {
        const forEnv = new Environment(environment, 'for');

        this.init.executeInstruction(interpreter, forEnv);

        while (true) {
            const conditionSymbol = this.condition.evaluate(interpreter, forEnv);

            if (conditionSymbol.type.type !== Type.BOOLEANO) {
                interpreter.addError(
                    'Semántico',
                    `Condición de for debe ser booleana, se recibió ${conditionSymbol.type.type}.`,
                    this.line,
                    this.column
                );
                break;
            }

            if (!conditionSymbol.value) {
                break;
            }

            const result = interpreter.executeBlock(this.block, forEnv, () => false);

            if (result?.type === Type.BREAK) {
                break;
            } else if (result?.type === Type.CONTINUE) {
                this.update.executeInstruction(interpreter, forEnv);
                continue;
            } else if (result?.type === Type.RETURN) {
                return result;
            }

            this.update.executeInstruction(interpreter, forEnv);
        }

        return null;
    }

    public toDot(dotGenerator: DotGenerator): string {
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