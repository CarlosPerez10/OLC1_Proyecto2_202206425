"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeCall = void 0;
const Expression_1 = require("../Expression");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
class NativeCall extends Expression_1.Expression {
    constructor(line, column, functionName, args) {
        super(line, column);
        this.functionName = functionName;
        this.args = args;
    }
    evaluate(interpreter, environment) {
        const typeInfo = { type: Type_1.Type.CADENA, isArray: false, dimensions: 0 };
        switch (this.functionName) {
            case 'toLower': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'toLower requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }
                const lowerArg = this.args[0].evaluate(interpreter, environment);
                if (lowerArg.type.type !== Type_1.Type.CADENA) {
                    interpreter.addError('Semántico', 'toLower requiere argumento de tipo cadena.', this.line, this.column);
                    throw new Error('Tipo incorrecto.');
                }
                const result = String(lowerArg.value).toLowerCase();
                return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
            }
            case 'toUpper': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'toUpper requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }
                const upperArg = this.args[0].evaluate(interpreter, environment);
                if (upperArg.type.type !== Type_1.Type.CADENA) {
                    interpreter.addError('Semántico', 'toUpper requiere argumento de tipo cadena.', this.line, this.column);
                    throw new Error('Tipo incorrecto.');
                }
                const result = String(upperArg.value).toUpperCase();
                return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
            }
            case 'length': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'length requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }
                const lengthArg = this.args[0].evaluate(interpreter, environment);
                let result;
                if (lengthArg.type.isArray) {
                    result = lengthArg.value.length;
                }
                else if (lengthArg.type.type === Type_1.Type.CADENA) {
                    result = String(lengthArg.value).length;
                }
                else {
                    interpreter.addError('Semántico', 'length requiere array o cadena.', this.line, this.column);
                    throw new Error('Tipo incorrecto.');
                }
                const intTypeInfo = { type: Type_1.Type.ENTERO, isArray: false, dimensions: 0 };
                return new Symbol_1.Symbol('', result, intTypeInfo, this.line, this.column);
            }
            case 'typeof': {
                if (this.args.length !== 1) {
                    interpreter.addError('Semántico', 'typeof requiere 1 argumento.', this.line, this.column);
                    throw new Error('Argumentos incorrectos.');
                }
                const typeofArg = this.args[0].evaluate(interpreter, environment);
                const result = typeofArg.type.type.toString();
                return new Symbol_1.Symbol('', result, typeInfo, this.line, this.column);
            }
            default:
                interpreter.addError('Semántico', `Función nativa '${this.functionName}' no existe.`, this.line, this.column);
                throw new Error('Función nativa no encontrada.');
        }
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(`NativeCall: ${this.functionName}`);
        this.args.forEach(arg => {
            const argNode = arg.toDot(dotGenerator);
            dotGenerator.addEdge(node, argNode);
        });
        return node;
    }
}
exports.NativeCall = NativeCall;
