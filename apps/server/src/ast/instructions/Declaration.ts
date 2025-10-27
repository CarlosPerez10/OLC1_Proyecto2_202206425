import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";
import { getDefaultValue } from "../../utils/TypeUtils";
import { TypeInfo } from "../../types/Type";

export class Declaration extends Instruction {
    constructor(
        line: number,
        column: number,
        private varType: TypeInfo,
        private ids: string[],
        private initialValues: Expression[] | null
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        for (let i = 0; i < this.ids.length; i++) {
            const id = this.ids[i];

            if (environment.getVariable(id)) {
                interpreter.addError(
                    'Semántico',
                    `Variable '${id}' ya declarada en este ámbito.`,
                    this.line,
                    this.column
                );
                continue;
            }

            let value: any;

            if (this.initialValues && i < this.initialValues.length) {
                const initSymbol = this.initialValues[i].evaluate(interpreter, environment);
                value = initSymbol.value;
            } else {
                value = this.varType.isArray ? [] : getDefaultValue(this.varType.type);
            }

            const symbol = new Symbol(id, value, this.varType, this.line, this.column);
            environment.setVariable(symbol);
        }
    }

    public toDot(dotGenerator: DotGenerator, parent?: string): string {
        const nodeId = dotGenerator.addNode('Declaration');
        
        if (parent) {
            dotGenerator.addEdge(parent, nodeId);
        }

        const typeNode = dotGenerator.addNode(`Type: ${this.varType.type}`);
        dotGenerator.addEdge(nodeId, typeNode);

        this.ids.forEach(id => {
            const idNode = dotGenerator.addNode(`ID: ${id}`);
            dotGenerator.addEdge(nodeId, idNode);
        });

        if (this.initialValues) {
            this.initialValues.forEach(expr => {
                const exprNode = expr.toDot(dotGenerator);
                dotGenerator.addEdge(nodeId, exprNode);
            });
        }

        return nodeId;
    }
}