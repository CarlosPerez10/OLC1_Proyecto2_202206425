"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.relationalTable = exports.arithmeticTable = void 0;
exports.getDefaultValue = getDefaultValue;
const Type_1 = require("../types/Type");
// Tabla de tipos para operaciones aritméticas
// [leftType][rightType] = resultType
exports.arithmeticTable = [
    // entero
    [Type_1.Type.ENTERO, Type_1.Type.DECIMAL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.ENTERO],
    // decimal
    [Type_1.Type.DECIMAL, Type_1.Type.DECIMAL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.DECIMAL],
    // booleano
    [Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.NULL],
    // cadena
    [Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.CADENA, Type_1.Type.NULL],
    // caracter
    [Type_1.Type.ENTERO, Type_1.Type.DECIMAL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.CARACTER]
];
// Tabla de tipos para operaciones relacionales
exports.relationalTable = [
    // entero
    [Type_1.Type.BOOLEANO, Type_1.Type.BOOLEANO, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.BOOLEANO],
    // decimal
    [Type_1.Type.BOOLEANO, Type_1.Type.BOOLEANO, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.BOOLEANO],
    // booleano
    [Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.BOOLEANO, Type_1.Type.NULL, Type_1.Type.NULL],
    // cadena
    [Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.BOOLEANO, Type_1.Type.NULL],
    // caracter
    [Type_1.Type.BOOLEANO, Type_1.Type.BOOLEANO, Type_1.Type.NULL, Type_1.Type.NULL, Type_1.Type.BOOLEANO]
];
// ✅ FUNCIÓN QUE FALTABA: Retorna valor por defecto según el tipo
function getDefaultValue(type) {
    switch (type) {
        case Type_1.Type.ENTERO:
            return 0;
        case Type_1.Type.DECIMAL:
            return 0.0;
        case Type_1.Type.BOOLEANO:
            return false;
        case Type_1.Type.CADENA:
            return '';
        case Type_1.Type.CARACTER:
            return '';
        default:
            return null;
    }
}
