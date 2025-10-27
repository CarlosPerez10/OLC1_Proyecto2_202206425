import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export class Access extends Expression {
    constructor(
        line: number,
        column: number,
        private object: Expression,
        private property: string
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const objectSymbol = this.object.evaluate(interpreter, environment);

        // For now, simplified object access
        if (typeof objectSymbol.value === 'object' && objectSymbol.value !== null) {
            if (this.property in objectSymbol.value) {
                return objectSymbol.value[this.property];
            }
        }

        interpreter.addError(
            'Semántico',
            `Propiedad '${this.property}' no encontrada en el objeto.`,
            this.line,
            this.column
        );
        throw new Error('Acceso a propiedad inválido.');
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode('Access');
        const objectNode = this.object.toDot(dotGenerator);
        const propNode = dotGenerator.addNode(this.property);
        dotGenerator.addEdge(node, objectNode);
        dotGenerator.addEdge(node, propNode);
        return node;
    }
}