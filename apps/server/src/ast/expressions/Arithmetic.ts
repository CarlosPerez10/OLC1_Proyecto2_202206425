import { Expression } from '../Expression';
import { Interpreter } from '../../interpreter/Interpreter';
import { Environment } from '../../interpreter/Environment';
import { Symbol } from '../../interpreter/Symbol';
import { Type } from '../../types/Type';
import { DotGenerator } from '../../reports/DotGenerator';

export enum ArithmeticOp {
  PLUS = 0,
  MINUS = 1,
  TIMES = 2,
  DIV = 3,
  MOD = 4,
  POW = 5
}

export class Arithmetic extends Expression {
  private left: Expression;
  private right: Expression;
  private operator: ArithmeticOp;

  constructor(
    line: number,
    column: number,
    left: Expression,
    right: Expression,
    operator: ArithmeticOp
  ) {
    super(line, column);
    this.left = left;
    this.right = right;
    this.operator = operator;
  }

  public evaluate(interpreter: Interpreter, environment: Environment): Symbol {
    const leftSymbol = this.left.evaluate(interpreter, environment);
    const rightSymbol = this.right.evaluate(interpreter, environment);

    const leftValue = leftSymbol.value;
    const rightValue = rightSymbol.value;
    const leftType = leftSymbol.type;
    const rightType = rightSymbol.type;

    let result: any;
    let resultType: Type;

    switch (this.operator) {
      case ArithmeticOp.PLUS:
        if (leftType === Type.CADENA || rightType === Type.CADENA) {
          result = String(leftValue) + String(rightValue);
          resultType = Type.CADENA;
        } else {
          result = Number(leftValue) + Number(rightValue);
          resultType = (leftType === Type.DECIMAL || rightType === Type.DECIMAL) ? Type.DECIMAL : Type.ENTERO;
        }
        break;

      case ArithmeticOp.MINUS:
        result = Number(leftValue) - Number(rightValue);
        resultType = (leftType === Type.DECIMAL || rightType === Type.DECIMAL) ? Type.DECIMAL : Type.ENTERO;
        break;

      case ArithmeticOp.TIMES:
        result = Number(leftValue) * Number(rightValue);
        resultType = (leftType === Type.DECIMAL || rightType === Type.DECIMAL) ? Type.DECIMAL : Type.ENTERO;
        break;

      case ArithmeticOp.DIV:
        if (Number(rightValue) === 0) {
          interpreter.addError('Ejecución', 'División por cero', this.line, this.column);
          return new Symbol(0, Type.ENTERO, this.line, this.column, '');
        }
        result = Number(leftValue) / Number(rightValue);
        resultType = Type.DECIMAL;
        break;

      case ArithmeticOp.MOD:
        if (Number(rightValue) === 0) {
          interpreter.addError('Ejecución', 'Módulo por cero', this.line, this.column);
          return new Symbol(0, Type.ENTERO, this.line, this.column, '');
        }
        result = Number(leftValue) % Number(rightValue);
        resultType = Type.ENTERO;
        break;

      case ArithmeticOp.POW:
        result = Math.pow(Number(leftValue), Number(rightValue));
        resultType = Type.DECIMAL;
        break;

      default:
        result = 0;
        resultType = Type.ENTERO;
        break;
    }

    return new Symbol(result, resultType, this.line, this.column, '');
  }

  public toDot(dotGenerator: DotGenerator): string {
    const operators = ['+', '-', '*', '/', '%', '^'];
    const opStr = operators[this.operator] || '?';
    
    const node = dotGenerator.addNode(`Operación\\n${opStr}`);
    
    if (this.left && typeof this.left.toDot === 'function') {
      const leftNode = this.left.toDot(dotGenerator);
      dotGenerator.addEdge(node, leftNode, 'izq');
    }
    
    if (this.right && typeof this.right.toDot === 'function') {
      const rightNode = this.right.toDot(dotGenerator);
      dotGenerator.addEdge(node, rightNode, 'der');
    }
    
    return node;
  }
}