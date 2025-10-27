import { Instruction } from "../Instruction";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { DotGenerator } from "../../reports/DotGenerator";

export class Method extends Instruction {
    constructor(
        line: number,
        column: number,
        private objectId: string,
        private methodName: string,
        private block: Instruction[]
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        // Implementación de métodos de objetos
        interpreter.addError(
            'Semántico',
            'Métodos de objetos no implementados completamente.',
            this.line,
            this.column
        );
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode(`Method: ${this.objectId}.${this.methodName}`);
        return node;
    }
}