import { Instruction } from "../Instruction";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class ObjectDef extends Instruction {
    constructor(
        line: number,
        column: number,
        private id: string,
        private properties: any[]
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        const objectTypeInfo = {
            type: Type.OBJECT,
            isArray: false,
            dimensions: 0,
            objectId: this.id
        };

        const objectSymbol = new Symbol(
            this.id,
            { properties: this.properties },
            objectTypeInfo,
            this.line,
            this.column
        );

        environment.setVariable(objectSymbol);
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode(`Object: ${this.id}`);
        return node;
    }
}