"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObjectInstance = void 0;
const Instruction_1 = require("../Instruction");
const Symbol_1 = require("../../interpreter/Symbol");
const Type_1 = require("../../types/Type");
class ObjectInstance extends Instruction_1.Instruction {
    constructor(line, column, objectType, instanceId, args) {
        super(line, column);
        this.objectType = objectType;
        this.instanceId = instanceId;
        this.args = args;
    }
    executeInstruction(interpreter, environment) {
        const objectDef = environment.getVariable(this.objectType);
        if (!objectDef) {
            interpreter.addError('Semántico', `Objeto '${this.objectType}' no definido.`, this.line, this.column);
            return;
        }
        const instanceTypeInfo = {
            type: Type_1.Type.OBJECT,
            isArray: false,
            dimensions: 0,
            objectId: this.objectType
        };
        const instance = new Symbol_1.Symbol(this.instanceId, { type: this.objectType, values: this.args }, instanceTypeInfo, this.line, this.column);
        environment.setVariable(instance);
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode(`Instance: ${this.instanceId} of ${this.objectType}`);
        return node;
    }
}
exports.ObjectInstance = ObjectInstance;
