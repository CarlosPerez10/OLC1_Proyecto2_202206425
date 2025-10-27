"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Assignment = void 0;
const Instruction_1 = require("../Instruction");
const Type_1 = require("../../types/Type");
class Assignment extends Instruction_1.Instruction {
    constructor(line, column, identifier, value, indices = null) {
        super(line, column);
        this.identifier = identifier;
        this.value = value;
        this.indices = indices;
    }
    executeInstruction(interpreter, environment) {
        const symbol = environment.getVariable(this.identifier);
        if (!symbol) {
            interpreter.addError('Semántico', `Variable '${this.identifier}' no declarada.`, this.line, this.column);
            return;
        }
        const newValue = this.value.evaluate(interpreter, environment);
        if (this.indices && this.indices.length > 0) {
            const arraySymbol = environment.getVariable(this.identifier);
            if (!arraySymbol || !arraySymbol.type.isArray) {
                interpreter.addError('Semántico', `'${this.identifier}' no es un array.`, this.line, this.column);
                return;
            }
            let currentArray = arraySymbol.value;
            for (let i = 0; i < this.indices.length - 1; i++) {
                const indexSymbol = this.indices[i].evaluate(interpreter, environment);
                if (indexSymbol.type.type !== Type_1.Type.ENTERO) {
                    interpreter.addError('Semántico', `Índice debe ser entero.`, this.line, this.column);
                    return;
                }
                const index = indexSymbol.value;
                if (!Array.isArray(currentArray) || index < 0 || index >= currentArray.length) {
                    interpreter.addError('Ejecución', `Índice fuera de rango: ${index}.`, this.line, this.column);
                    return;
                }
                currentArray = currentArray[index];
            }
            const lastIndexSymbol = this.indices[this.indices.length - 1].evaluate(interpreter, environment);
            if (lastIndexSymbol.type.type !== Type_1.Type.ENTERO) {
                interpreter.addError('Semántico', `Índice debe ser entero.`, this.line, this.column);
                return;
            }
            const lastIndex = lastIndexSymbol.value;
            if (!Array.isArray(currentArray) || lastIndex < 0 || lastIndex >= currentArray.length) {
                interpreter.addError('Ejecución', `Índice fuera de rango: ${lastIndex}.`, this.line, this.column);
                return;
            }
            currentArray[lastIndex] = newValue.value;
        }
        else {
            environment.updateVariable(this.identifier, newValue.value);
        }
    }
    toDot(dotGenerator) {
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
exports.Assignment = Assignment;
