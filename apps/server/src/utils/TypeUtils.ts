import { Type } from '../types/Type';

// Tabla de tipos para operaciones aritméticas
// [leftType][rightType] = resultType
export const arithmeticTable: Type[][] = [
  // entero
  [Type.ENTERO, Type.DECIMAL, Type.NULL, Type.NULL, Type.ENTERO],
  // decimal
  [Type.DECIMAL, Type.DECIMAL, Type.NULL, Type.NULL, Type.DECIMAL],
  // booleano
  [Type.NULL, Type.NULL, Type.NULL, Type.NULL, Type.NULL],
  // cadena
  [Type.NULL, Type.NULL, Type.NULL, Type.CADENA, Type.NULL],
  // caracter
  [Type.ENTERO, Type.DECIMAL, Type.NULL, Type.NULL, Type.CARACTER]
];

// Tabla de tipos para operaciones relacionales
export const relationalTable: Type[][] = [
  // entero
  [Type.BOOLEANO, Type.BOOLEANO, Type.NULL, Type.NULL, Type.BOOLEANO],
  // decimal
  [Type.BOOLEANO, Type.BOOLEANO, Type.NULL, Type.NULL, Type.BOOLEANO],
  // booleano
  [Type.NULL, Type.NULL, Type.BOOLEANO, Type.NULL, Type.NULL],
  // cadena
  [Type.NULL, Type.NULL, Type.NULL, Type.BOOLEANO, Type.NULL],
  // caracter
  [Type.BOOLEANO, Type.BOOLEANO, Type.NULL, Type.NULL, Type.BOOLEANO]
];

// ✅ FUNCIÓN QUE FALTABA: Retorna valor por defecto según el tipo
export function getDefaultValue(type: Type): any {
  switch (type) {
    case Type.ENTERO:
      return 0;
    case Type.DECIMAL:
      return 0.0;
    case Type.BOOLEANO:
      return false;
    case Type.CADENA:
      return '';
    case Type.CARACTER:
      return '';
    default:
      return null;
  }
}