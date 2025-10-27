"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Access = void 0;
const Expression_1 = require("../Expression");
class Access extends Expression_1.Expression {
    constructor(line, column, object, property) {
        super(line, column);
        this.object = object;
        this.property = property;
    }
    evaluate(interpreter, environment) {
        const objectSymbol = this.object.evaluate(interpreter, environment);
        // For now, simplified object access
        if (typeof objectSymbol.value === 'object' && objectSymbol.value !== null) {
            if (this.property in objectSymbol.value) {
                return objectSymbol.value[this.property];
            }
        }
        interpreter.addError('Semántico', `Propiedad '${this.property}' no encontrada en el objeto.`, this.line, this.column);
        throw new Error('Acceso a propiedad inválido.');
    }
    toDot(dotGenerator) {
        const node = dotGenerator.addNode('Access');
        const objectNode = this.object.toDot(dotGenerator);
        const propNode = dotGenerator.addNode(this.property);
        dotGenerator.addEdge(node, objectNode);
        dotGenerator.addEdge(node, propNode);
        return node;
    }
}
exports.Access = Access;
