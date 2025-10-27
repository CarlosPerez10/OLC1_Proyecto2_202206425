import { TypeInfo } from '../types/Type';

export class Symbol {
  constructor(
    public id: string,
    public value: any,
    public type: TypeInfo,
    public line: number,
    public column: number
  ) {}
}

export interface FunctionParam {
  id: string;
  type: TypeInfo;
  defaultValue?: any;
}

export class FunctionSymbol {
  constructor(
    public id: string,
    public type: TypeInfo,
    public params: FunctionParam[],
    public instructions: any[],
    public line: number,
    public column: number
  ) {}
}