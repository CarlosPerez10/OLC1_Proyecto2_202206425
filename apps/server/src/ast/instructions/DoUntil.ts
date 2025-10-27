import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class DoUntil extends Instruction {
    constructor(
        line: number,
        column: number,
        private block: Instruction[],
        private condition: Expression
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): any {
        const doEnv = new Environment(environment, 'do-until');

        do {
            const result = interpreter.executeBlock(this.block, doEnv, () => false);

            if (result?.type === Type.BREAK) {
                break;
            } else if (result?.type === Type.CONTINUE) {
                // Continue to condition check
            } else if (result?.type === Type.RETURN) {
                return result;
            }

            const conditionSymbol = this.condition.evaluate(interpreter, doEnv);

            if (conditionSymbol.type.type !== Type.BOOLEANO) {
                interpreter.addError(
                    'Semántico',
                    `Condición de do-until debe ser booleana, se recibió ${conditionSymbol.type.type}.`,
                    this.line,
                    this.column
                );
                break;
            }

            if (conditionSymbol.value) {
                break;
            }
        } while (true);

        return null;
    }

    public toDot(dotGenerator: DotGenerator): string {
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