import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class While extends Instruction {
    constructor(
        line: number,
        column: number,
        private condition: Expression,
        private block: Instruction[]
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): any {
        const whileEnv = new Environment(environment, 'while');

        while (true) {
            const conditionSymbol = this.condition.evaluate(interpreter, whileEnv);

            if (conditionSymbol.type.type !== Type.BOOLEANO) {
                interpreter.addError(
                    'Semántico',
                    `Condición de while debe ser booleana, se recibió ${conditionSymbol.type.type}.`,
                    this.line,
                    this.column
                );
                break;
            }

            if (!conditionSymbol.value) {
                break;
            }

            const result = interpreter.executeBlock(this.block, whileEnv, () => false);

            if (result?.type === Type.BREAK) {
                break;
            } else if (result?.type === Type.CONTINUE) {
                continue;
            } else if (result?.type === Type.RETURN) {
                return result;
            }
        }

        return null;
    }

    public toDot(dotGenerator: DotGenerator): string {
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