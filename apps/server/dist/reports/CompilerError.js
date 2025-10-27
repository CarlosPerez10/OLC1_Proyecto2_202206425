"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompilerError = void 0;
class CompilerError {
    constructor(type, message, line, column, file) {
        this.type = type;
        this.message = message;
        this.line = line;
        this.column = column;
        this.file = file;
    }
}
exports.CompilerError = CompilerError;
