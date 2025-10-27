"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Environment = void 0;
class Environment {
    constructor(parent, name) {
        this.variables = new Map();
        this.functions = new Map();
        this.parent = parent;
        this.name = name;
    }
    setVariable(symbol) {
        this.variables.set(symbol.id, symbol);
    }
    getVariable(id) {
        const symbol = this.variables.get(id);
        if (symbol) {
            return symbol;
        }
        if (this.parent) {
            return this.parent.getVariable(id);
        }
        return undefined;
    }
    updateVariable(id, value) {
        if (this.variables.has(id)) {
            const symbol = this.variables.get(id);
            symbol.value = value;
            return true;
        }
        if (this.parent) {
            return this.parent.updateVariable(id, value);
        }
        return false;
    }
    setFunction(func) {
        this.functions.set(func.id, func);
    }
    getFunction(id) {
        const func = this.functions.get(id);
        if (func) {
            return func;
        }
        if (this.parent) {
            return this.parent.getFunction(id);
        }
        return undefined;
    }
    getAllSymbols() {
        return Array.from(this.variables.values());
    }
    getAllFunctions() {
        return Array.from(this.functions.values());
    }
}
exports.Environment = Environment;
