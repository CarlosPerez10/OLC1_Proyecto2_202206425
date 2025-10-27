import { Instruction } from "../Instruction";
import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Type } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class Assignment extends Instruction {
    constructor(
        line: number,
        column: number,
        private identifier: string,
        private value: Expression,
        private indices: Expression[] | null = null
    ) {
        super(line, column);
    }

    public executeInstruction(interpreter: Interpreter, environment: Environment): void {
        const symbol = environment.getVariable(this.identifier);

        if (!symbol) {
            interpreter.addError(
                'Semántico',
                `Variable '${this.identifier}' no declarada.`,
                this.line,
                this.column
            );
            return;
        }

        const newValue = this.value.evaluate(interpreter, environment);

        if (this.indices && this.indices.length > 0) {
            const arraySymbol = environment.getVariable(this.identifier);

            if (!arraySymbol || !arraySymbol.type.isArray) {
                interpreter.addError(
                    'Semántico',
                    `'${this.identifier}' no es un array.`,
                    this.line,
                    this.column
                );
                return;
            }

            let currentArray = arraySymbol.value;

            for (let i = 0; i < this.indices.length - 1; i++) {
                const indexSymbol = this.indices[i].evaluate(interpreter, environment);

                if (indexSymbol.type.type !== Type.ENTERO) {
                    interpreter.addError(
                        'Semántico',
                        `Índice debe ser entero.`,
                        this.line,
                        this.column
                    );
                    return;
                }

                const index = indexSymbol.value;

                if (!Array.isArray(currentArray) || index < 0 || index >= currentArray.length) {
                    interpreter.addError(
                        'Ejecución',
                        `Índice fuera de rango: ${index}.`,
                        this.line,
                        this.column
                    );
                    return;
                }

                currentArray = currentArray[index];
            }

            const lastIndexSymbol = this.indices[this.indices.length - 1].evaluate(interpreter, environment);

            if (lastIndexSymbol.type.type !== Type.ENTERO) {
                interpreter.addError(
                    'Semántico',
                    `Índice debe ser entero.`,
                    this.line,
                    this.column
                );
                return;
            }

            const lastIndex = lastIndexSymbol.value;

            if (!Array.isArray(currentArray) || lastIndex < 0 || lastIndex >= currentArray.length) {
                interpreter.addError(
                    'Ejecución',
                    `Índice fuera de rango: ${lastIndex}.`,
                    this.line,
                    this.column
                );
                return;
            }

            currentArray[lastIndex] = newValue.value;
        } else {
            environment.updateVariable(this.identifier, newValue.value);
        }
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode(`Assignment: ${this.identifier}`);
        const valueNode = this.value.toDot(dotGenerator);
        dotGenerator.addEdge(node, valueNode);

        if (this.indices) {
            this.indices.forEach(idx => {
                const idxNode = idx.toDot(dotGenerator);
                dotGenerator.addEdge(node, idxNode);
            });
        }

        return node;
    }
}