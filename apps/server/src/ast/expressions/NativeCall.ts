import { Expression } from "../Expression";
import { Interpreter } from "../../interpreter/Interpreter";
import { Environment } from "../../interpreter/Environment";
import { Symbol } from "../../interpreter/Symbol";
import { Type, TypeInfo } from "../../types/Type";
import { DotGenerator } from "../../reports/DotGenerator";

export class NativeCall extends Expression {
    constructor(
        line: number,
        column: number,
        private functionName: string,
        private args: Expression[]
    ) {
        super(line, column);
    }

    public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
        const typeInfo: TypeInfo = { type: Type.CADENA, isArray: false, dimensions: 0 };

        switch (this.functionName) {
            case 'toLower': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'toLower requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }

                const lowerArg = this.args[0].evaluate(interpreter, environment);

                if (lowerArg.type.type !== Type.CADENA) {
                    interpreter.addError('Semántico', 'toLower requiere argumento de tipo cadena.', this.line, this.column);
                    throw new Error('Tipo incorrecto.');
                }

                const result = String(lowerArg.value).toLowerCase();
                return new Symbol('', result, typeInfo, this.line, this.column);
            }

            case 'toUpper': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'toUpper requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }

                const upperArg = this.args[0].evaluate(interpreter, environment);

                if (upperArg.type.type !== Type.CADENA) {
                    interpreter.addError('Semántico', 'toUpper requiere argumento de tipo cadena.', this.line, this.column);
                    throw new Error('Tipo incorrecto.');
                }

                const result = String(upperArg.value).toUpperCase();
                return new Symbol('', result, typeInfo, this.line, this.column);
            }

            case 'length': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'length requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }

                const lengthArg = this.args[0].evaluate(interpreter, environment);
                let result: number;

                if (lengthArg.type.isArray) {
                    result = (lengthArg.value as any[]).length;
                } else if (lengthArg.type.type === Type.CADENA) {
                    result = String(lengthArg.value).length;
                } else {
                    interpreter.addError('Semántico', 'length requiere array o cadena.', this.line, this.column);
                    throw new Error('Tipo incorrecto.');
                }

                const intTypeInfo: TypeInfo = { type: Type.ENTERO, isArray: false, dimensions: 0 };
                return new Symbol('', result, intTypeInfo, this.line, this.column);
            }

            case 'typeof': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'typeof requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }

                const typeofArg = this.args[0].evaluate(interpreter, environment);
                const result = typeofArg.type.type.toString();
                return new Symbol('', result, typeInfo, this.line, this.column);
            }

            default:
                interpreter.addError('Semántico', `Función nativa '${this.functionName}' no existe.`, this.line, this.column);
                throw new Error('Función nativa no encontrada.');
        }
    }

    public toDot(dotGenerator: DotGenerator): string {
        const node = dotGenerator.addNode(`NativeCall: ${this.functionName}`);
        
        this.args.forEach(arg => {
            const argNode = arg.toDot(dotGenerator);
            dotGenerator.addEdge(node, argNode);
        });

        return node;
    }
}