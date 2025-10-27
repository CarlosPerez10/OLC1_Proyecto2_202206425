"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Type = void 0;
exports.typeToString = typeToString;
var Type;
(function (Type) {
    Type["ENTERO"] = "entero";
    Type["DECIMAL"] = "decimal";
    Type["BOOLEANO"] = "booleano";
    Type["CADENA"] = "cadena";
    Type["CARACTER"] = "caracter";
    Type["VOID"] = "void";
    Type["NULL"] = "null";
    Type["BREAK"] = "break";
    Type["CONTINUE"] = "continue";
    Type["RETURN"] = "return";
    Type["OBJECT"] = "object";
})(Type || (exports.Type = Type = {}));
function typeToString(type) {
    return type.toString();
}
