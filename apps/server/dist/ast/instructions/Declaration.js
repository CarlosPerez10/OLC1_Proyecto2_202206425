"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Declaration = void 0;
const Instruction_1 = require("../Instruction");
const Symbol_1 = require("../../interpreter/Symbol");
const TypeUtils_1 = require("../../utils/TypeUtils");
class Declaration extends Instruction_1.Instruction {
    constructor(line, column, varType, ids, initialValues) {
        super(line, column);
        this.varType = varType;
        this.ids = ids;
        this.initialValues = initialValues;
    }
    executeInstruction(interpreter, environment) {
        for (let i = 0; i < this.ids.length; i++) {
            const id = this.ids[i];
            if (environment.getVariable(id)) {
                interpreter.addError('Semántico', `Variable '${id}' ya declarada en este ámbito.`, this.line, this.column);
                continue;
            }
            let value;
            if (this.initialValues && i < this.initialValues.length) {
                const initSymbol = this.initialValues[i].evaluate(interpreter, environment);
                value = initSymbol.value;
            }
            else {
                value = this.varType.isArray ? [] : (0, TypeUtils_1.getDefaultValue)(this.varType.type);
            }
            const symbol = new Symbol_1.Symbol(id, value, this.varType, this.line, this.column);
            environment.setVariable(symbol);
        }
    }
    toDot(dotGenerator, parent) {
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
exports.Declaration = Declaration;
