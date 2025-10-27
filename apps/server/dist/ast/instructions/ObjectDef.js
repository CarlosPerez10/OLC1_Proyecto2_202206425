"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObjectDef = void 0;
const Instruction_1 = require("../Instruction");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
class ObjectDef extends Instruction_1.Instruction {
    constructor(line, column, id, properties) {
        super(line, column);
        this.id = id;
        this.properties = properties;
    }
    executeInstruction(interpreter, environment) {
        const objectTypeInfo = {
            type: Type_1.Type.OBJECT,
            isArray: false,
            dimensions: 0,
            objectId: this.id
        };
        const objectSymbol = new Symbol_1.Symbol(this.id, { properties: this.properties }, objectTypeInfo, this.line, this.column);
        environment.setVariable(objectSymbol);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(`Object: ${this.id}`);
        return node;
    }
}
exports.ObjectDef = ObjectDef;
