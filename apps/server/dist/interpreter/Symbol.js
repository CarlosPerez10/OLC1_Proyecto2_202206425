"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FunctionSymbol = exports.Symbol = void 0;
class Symbol {
    constructor(id, value, type, line, column) {
        this.id = id;
        this.value = value;
        this.type = type;
        this.line = line;
        this.column = column;
    }
}
exports.Symbol = Symbol;
class FunctionSymbol {
    constructor(id, type, params, instructions, line, column) {
        this.id = id;
        this.type = type;
        this.params = params;
        this.instructions = instructions;
        this.line = line;
        this.column = column;
    }
}
exports.FunctionSymbol = FunctionSymbol;
