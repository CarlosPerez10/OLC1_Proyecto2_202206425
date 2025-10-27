"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Interpreter = void 0;
const Environment_1 = require("./Environment");
const DotGenerator_1 = require("../reports/DotGenerator");
class Interpreter {
    constructor() {
        this.globalEnv = new Environment_1.Environment(null, 'global');
        this.output = [];
        this.errors = [];
        this.currentFile = '';
        this.dotGenerator = new DotGenerator_1.DotGenerator();
    }
    run(ast) {
        this.output = [];
        this.errors = [];
        this.dotGenerator = new DotGenerator_1.DotGenerator();
        try {
            // Generar AST
            ast.forEach(instruction => {
                instruction.toDot(this.dotGenerator);
            });
            // Ejecutar instrucciones
            this.executeBlock(ast, this.globalEnv, () => false);
        }
        catch (error) {
            console.error('Error durante la ejecución:', error);
            this.addError('Ejecución', error.message || 'Error desconocido', 0, 0);
        }
    }
    executeBlock(instructions, environment, shouldBreak) {
        for (const instruction of instructions) {
            if (shouldBreak()) {
                break;
            }
            try {
                const result = instruction.executeInstruction(this, environment);
                if (result) {
                    return result;
                }
            }
            catch (error) {
                console.error('Error ejecutando instrucción:', error);
                this.addError('Ejecución', error.message || 'Error en instrucción', 0, 0);
            }
        }
        return null;
    }
    addOutput(value) {
        this.output.push(value);
    }
    addError(type, description, line, column) {
        this.errors.push({ type, description, line, column });
    }
    getOutput() {
        return this.output.join('');
    }
    getErrors() {
        return this.errors;
    }
    getSymbolTable() {
        const symbols = [];
        const collectSymbols = (env) => {
            const envSymbols = env.getAllSymbols();
            envSymbols.forEach(symbol => {
                symbols.push({
                    id: symbol.id,
                    type: symbol.type.type,
                    value: symbol.value,
                    line: symbol.line,
                    column: symbol.column
                });
            });
            // Recorrer entornos hijos si es necesario
        };
        collectSymbols(this.globalEnv);
        return symbols;
    }
    getAST() {
        return this.dotGenerator.getDot();
    }
    setCurrentFile(filename) {
        this.currentFile = filename;
    }
}
exports.Interpreter = Interpreter;
