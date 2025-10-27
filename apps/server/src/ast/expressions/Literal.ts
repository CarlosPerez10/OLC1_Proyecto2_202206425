import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type, TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class Literal extends Expression {
    constructor(
        line: number,
        column: number,
        private value: any,
        private literalType: Type
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const typeInfo: TypeInfo = { 
            type: this.literalType, 
            isArray: false, 
            dimensions: 0 
        };
        return new Symbol('', this.value, typeInfo, this.line, this.column);
    }

    public toDot(dot: DotGenerator, parent?: string): string {
        const nodeId = dot.addNode(`Literal\\n${this.value}`);
        
        if (parent) {
            dot.addEdge(parent, nodeId);
        }

        return nodeId;
    }
}