import { Instruction } from "../Instruction";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { FunctionSymbol, FunctionParam } from "../../interpreter/Symbol";
import { DotGenerator } from "../../reports/DotGenerator";
import { TypeInfo } from "../../types/Type";

export class Func extends Instruction {
    constructor(
        line: number,
        column: number,
        private returnType: TypeInfo,
        private id: string,
        private params: FunctionParam[],
        private block: Instruction[]
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        if (environment.getFunction(this.id)) {
            interpreter.addError(
                'Semántico',
                `Función '${this.id}' ya declarada.`,
                this.line,
                this.column
            );
            return;
        }

        const funcSymbol = new FunctionSymbol(
            this.id,
            this.returnType,
            this.params,
            this.block,
            this.line,
            this.column
        );

        environment.setFunction(funcSymbol);
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode(`Function: ${this.id}`);
        
        const paramsNode = dotGenerator.addNode('Parameters');
        dotGenerator.addEdge(node, paramsNode);
        this.params.forEach(param => {
            const paramNode = dotGenerator.addNode(`${param.id}: ${param.type.type}`);
            dotGenerator.addEdge(paramsNode, paramNode);
        });

        const bodyNode = dotGenerator.addNode('Body');
        dotGenerator.addEdge(node, bodyNode);
        this.block.forEach(instr => {
            const instrNode = instr.toDot(dotGenerator);
            dotGenerator.addEdge(bodyNode, instrNode);
        });

        return node;
    }
}