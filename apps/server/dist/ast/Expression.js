"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Expression = void 0;
const AstNode_1 = require("./AstNode");
class Expression extends AstNode_1.AstNode {
    constructor(line, column) {
        super(line, column);
    }
    execute(env, interpreter) {
        return this.evaluate(interpreter, env);
    }
}
exports.Expression = Expression;
