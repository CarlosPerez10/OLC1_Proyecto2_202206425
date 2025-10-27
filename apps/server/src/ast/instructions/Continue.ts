import { Instruction } from "../Instruction";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class Continue extends Instruction {
    constructor(line: number, column: number) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): any {
        return { type: Type.CONTINUE };
    }

    public toDot(dotGenerator: DotGenerator): string {
        return dotGenerator.addNode('Continue');
    }
}