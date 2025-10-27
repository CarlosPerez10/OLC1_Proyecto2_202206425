import { Instruction } from "../Instruction";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class ObjectInstance extends Instruction {
    constructor(
        line: number,
        column: number,
        private objectType: string,
        private instanceId: string,
        private args: any[]
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        const objectDef = environment.getVariable(this.objectType);

        if (!objectDef) {
            interpreter.addError(
                'Semántico',
                `Objeto '${this.objectType}' no definido.`,
                this.line,
                this.column
            );
            return;
        }

        const instanceTypeInfo = {
            type: Type.OBJECT,
            isArray: false,
            dimensions: 0,
            objectId: this.objectType
        };

        const instance = new Symbol(
            this.instanceId,
            { type: this.objectType, values: this.args },
            instanceTypeInfo,
            this.line,
            this.column
        );

        environment.setVariable(instance);
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode(`Instance: ${this.instanceId} of ${this.objectType}`);
        return node;
    }
}