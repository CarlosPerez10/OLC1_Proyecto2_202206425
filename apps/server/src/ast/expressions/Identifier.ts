import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";

export class Identifier extends Expression {
    constructor(
        line: number,
        column: number,
        public id: string
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const symbol = environment.getVariable(this.id);
        
        if (!symbol) {
            interpreter.addError(
                'Semántico',
                `Variable '${this.id}' no declarada.`,
                this.line,
                this.column
            );
            throw new Error(`Variable '${this.id}' no declarada.`);
        }
        
        return symbol;
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode(`ID: ${this.id}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        return nodeId;
    }
}