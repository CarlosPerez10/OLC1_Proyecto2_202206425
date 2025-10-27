import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class If extends Instruction {
    constructor(
        line: number,
        column: number,
        private condition: Expression,
        private thenBlock: Instruction[],
        private elseBlock: Instruction[] | null
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): any {
        const conditionSymbol = this.condition.evaluate(interpreter, environment);

        if (conditionSymbol.type.type !== Type.BOOLEANO) {
            interpreter.addError(
                'Semántico',
                `Condición debe ser de tipo booleano, se recibió ${conditionSymbol.type.type}.`,
                this.line,
                this.column
            );
            return;
        }

        const ifEnv = new Environment(environment, 'if');

        if (conditionSymbol.value) {
            return interpreter.executeBlock(this.thenBlock, ifEnv, () => false);
        } else if (this.elseBlock) {
            return interpreter.executeBlock(this.elseBlock, ifEnv, () => false);
        }

        return null;
    }

    public toDot(dotGenerator: DotGenerator): string {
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