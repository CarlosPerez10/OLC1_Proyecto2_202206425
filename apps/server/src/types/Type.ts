export enum Type {
  ENTERO = 'entero',
  DECIMAL = 'decimal',
  BOOLEANO = 'booleano',
  CADENA = 'cadena',
  CARACTER = 'caracter',
  VOID = 'void',
  NULL = 'null',
  BREAK = 'break',
  CONTINUE = 'continue',
  RETURN = 'return',
  OBJECT = 'object'
}

export interface TypeInfo {
  type: Type;
  isArray: boolean;
  dimensions: number;
  objectId?: string;
}

export function typeToString(type: Type): string {
  return type.toString();
}