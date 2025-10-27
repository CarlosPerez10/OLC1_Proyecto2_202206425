%{
  const { AstNode } = require('../ast/AstNode');
  const { Type } = require('../types/Type');
  const { Print } = require('../ast/instructions/Print');
  const { Declaration } = require('../ast/instructions/Declaration');
  const { Assignment } = require('../ast/instructions/Assignment');
  const { If } = require('../ast/instructions/If');
  const { While } = require('../ast/instructions/While');
  const { DoUntil } = require('../ast/instructions/DoUntil');
  const { For } = require('../ast/instructions/For');
  const { Break } = require('../ast/instructions/Break');
  const { Continue } = require('../ast/instructions/Continue');
  const { Return } = require('../ast/instructions/Return');
  const { Func } = require('../ast/instructions/Func');
  const { Proc } = require('../ast/instructions/Proc');
  const { Execute } = require('../ast/instructions/Execute');
  const { Literal } = require('../ast/expressions/Literal');
  const { Identifier } = require('../ast/expressions/Identifier');
  const { Arithmetic } = require('../ast/expressions/Arithmetic');
  const { Relational } = require('../ast/expressions/Relational');
  const { Logical } = require('../ast/expressions/Logical');
  const { Unary } = require('../ast/expressions/Unary');
  const { Call } = require('../ast/expressions/Call');
  const { ArrayAccess } = require('../ast/expressions/ArrayAccess');
  const { ArrayLiteral } = require('../ast/expressions/ArrayLiteral');
  const { Cast } = require('../ast/expressions/Cast');
  const { Ternary } = require('../ast/expressions/Ternary');
  const { Postfix } = require('../ast/expressions/Postfix');
  const { CompilerError } = require('../reports/CompilerError');
  
  const ArithmeticOp = { PLUS: '+', MINUS: '-', TIMES: '*', DIV: '/', MOD: '%', POW: '^' };
  const RelationalOp = { EQ: '==', NEQ: '!=', LT: '<', GT: '>', LTE: '<=', GTE: '>=' };
  const LogicalOp = { AND: '&&', OR: '||' };
  const UnaryOp = { NOT: '!', MINUS: '-' };
  const PostfixOp = { INC: '++', DEC: '--' };
%}

%lex
%options case-insensitive
%%
\s+                         /* skip whitespace */
"//".*                      /* skip line comments */
"/*"(.|\n|\r)*?"*/"         /* skip block comments */
"entero"                    return 'KW_ENTERO';
"decimal"                   return 'KW_DECIMAL';
"booleano"                  return 'KW_BOOLEANO';
"cadena"                    return 'KW_CADENA';
"caracter"                  return 'KW_CARACTER';
"con"                       return 'KW_CON';
"valor"                     return 'KW_VALOR';
"si"                        return 'KW_SI';
"de"                        return 'KW_DE';
"lo"                        return 'KW_LO';
"contrario"                 return 'KW_CONTRARIO';
"sino"                      return 'KW_SINO';
"mientras"                  return 'KW_MIENTRAS';
"hacer"                     return 'KW_HACER';
"hasta"                     return 'KW_HASTA';
"para"                      return 'KW_PARA';
"romper"                    return 'KW_ROMPER';
"continuar"                 return 'KW_CONTINUAR';
"retornar"                  return 'KW_RETORNAR';
"imprimir"                  return 'KW_IMPRIMIR';
"imprimirln"                return 'KW_IMPRIMIRLN';
"nl"                        return 'KW_NL';
"funcion"                   return 'KW_FUNCION';
"procedimiento"             return 'KW_PROCEDIMIENTO';
"ejecutar"                  return 'KW_EJECUTAR';
"verdadero"                 return 'KW_VERDADERO';
"falso"                     return 'KW_FALSO';
"++"                        return 'INC';
"--"                        return 'DEC';
"+"                         return 'PLUS';
"-"                         return 'MINUS';
"*"                         return 'TIMES';
"/"                         return 'DIV';
"%"                         return 'MOD';
"^"                         return 'POW';
"=="                        return 'EQ';
"!="                        return 'NEQ';
"<="                        return 'LTE';
">="                        return 'GTE';
"<"                         return 'LT';
">"                         return 'GT';
"&&"                        return 'AND';
"||"                        return 'OR';
"!"                         return 'NOT';
"="                         return 'ASSIGN';
"("                         return 'LPAREN';
")"                         return 'RPAREN';
"{"                         return 'LBRACE';
"}"                         return 'RBRACE';
"["                         return 'LBRACKET';
"]"                         return 'RBRACKET';
";"                         return 'SEMICOLON';
","                         return 'COMMA';
":"                         return 'COLON';
"?"                         return 'QUESTION';
[0-9]+("."[0-9]+)\b         return 'DECIMAL_LITERAL';
[0-9]+\b                    return 'INTEGER_LITERAL';
\"([^\\\"]|\\.)*\"          return 'STRING_LITERAL';
\'([^\\\']|\\.)\'           return 'CHAR_LITERAL';
[a-zA-Z_][a-zA-Z0-9_]*      return 'IDENTIFIER';
<<EOF>>                     return 'EOF';
.                           { 
                              if (!yy.errors) yy.errors = []; 
                              yy.errors.push(new CompilerError('Léxico', 'Carácter no reconocido: "' + yytext + '"', yylloc.first_line, yylloc.first_column, yy.file || 'main.sc')); 
                            }
/lex

%left 'QUESTION' 'COLON'
%left 'OR'
%left 'AND'
%left 'EQ' 'NEQ'
%left 'LT' 'GT' 'LTE' 'GTE'
%left 'PLUS' 'MINUS'
%left 'TIMES' 'DIV' 'MOD'
%right 'POW'
%right 'NOT' UMINUS CAST
%left 'INC' 'DEC'
%left 'LBRACKET' 'LPAREN'

%start program

%%

program
  : stmt_list EOF { 
      if (!yy.errors) yy.errors = []; 
      return $1; 
    }
  ;

stmt_list
  : stmt_list stmt { 
      if (!$1) $1 = [];
      if ($2) $1.push($2);
      $$ = $1;
    }
  | %empty { $$ = []; }
  ;

stmt
  : decl_stmt { $$ = $1; }
  | assign_stmt { $$ = $1; }
  | print_stmt { $$ = $1; }
  | if_stmt { $$ = $1; }
  | while_stmt { $$ = $1; }
  | do_until_stmt { $$ = $1; }
  | for_stmt { $$ = $1; }
  | break_stmt { $$ = $1; }
  | continue_stmt { $$ = $1; }
  | return_stmt { $$ = $1; }
  | func_decl { $$ = $1; }
  | proc_decl { $$ = $1; }
  | exec_stmt { $$ = $1; }
  | error SEMICOLON { 
      if (!yy.errors) yy.errors = []; 
      yy.errors.push(new CompilerError('Sintáctico', 'Error en declaración', @1.first_line, @1.first_column, yy.file || 'main.sc')); 
      $$ = null; 
    }
  ;

decl_stmt
  : type IDENTIFIER KW_CON KW_VALOR expression SEMICOLON { 
      $$ = new Declaration(@1.first_line, @1.first_column, $1, [$2], [$5]); 
    }
  | type IDENTIFIER SEMICOLON { 
      $$ = new Declaration(@1.first_line, @1.first_column, $1, [$2], null); 
    }
  ;

type
  : KW_ENTERO { $$ = { type: Type.ENTERO, isArray: false, dimensions: 0 }; }
  | KW_DECIMAL { $$ = { type: Type.DECIMAL, isArray: false, dimensions: 0 }; }
  | KW_BOOLEANO { $$ = { type: Type.BOOLEANO, isArray: false, dimensions: 0 }; }
  | KW_CADENA { $$ = { type: Type.CADENA, isArray: false, dimensions: 0 }; }
  | KW_CARACTER { $$ = { type: Type.CARACTER, isArray: false, dimensions: 0 }; }
  | type LBRACKET RBRACKET { 
      $$ = { type: $1.type, isArray: true, dimensions: $1.dimensions + 1 }; 
    }
  ;

assign_stmt
  : lvalue ASSIGN expression SEMICOLON { 
      $$ = new Assignment(@1.first_line, @1.first_column, $1, $3); 
    }
  ;

lvalue
  : IDENTIFIER { $$ = new Identifier(@1.first_line, @1.first_column, $1); }
  | IDENTIFIER idx_list { 
      $$ = new ArrayAccess(@1.first_line, @1.first_column, new Identifier(@1.first_line, @1.first_column, $1), $2); 
    }
  ;

print_stmt
  : KW_IMPRIMIR LPAREN expression RPAREN SEMICOLON
    { 
      $$ = new Print(@1.first_line, @1.first_column, $3, false); 
    }
  | KW_IMPRIMIRLN LPAREN expression RPAREN SEMICOLON
    { 
      $$ = new Print(@1.first_line, @1.first_column, $3, true); 
    }
  | KW_IMPRIMIRLN LPAREN KW_NL RPAREN SEMICOLON
    { 
      $$ = new Print(@1.first_line, @1.first_column, new Literal(@3.first_line, @3.first_column, '\n', Type.CADENA), true); 
    }
  | KW_IMPRIMIR KW_NL expression SEMICOLON { 
      $$ = new Print(@1.first_line, @1.first_column, $3, true); 
    }
  | KW_IMPRIMIR expression SEMICOLON { 
      $$ = new Print(@1.first_line, @1.first_column, $2, false); 
    }
  ;

if_stmt
  : KW_SI LPAREN expression RPAREN block { 
      $$ = new If(@1.first_line, @1.first_column, $3, $5, null); 
    }
  | KW_SI LPAREN expression RPAREN block KW_DE KW_LO KW_CONTRARIO block { 
      $$ = new If(@1.first_line, @1.first_column, $3, $5, $9); 
    }
  | KW_SI LPAREN expression RPAREN block KW_DE KW_LO KW_CONTRARIO if_stmt { 
      $$ = new If(@1.first_line, @1.first_column, $3, $5, [$9]); 
    }
  | KW_SI LPAREN expression RPAREN block KW_SINO block { 
      $$ = new If(@1.first_line, @1.first_column, $3, $5, $7); 
    }
  | KW_SI LPAREN expression RPAREN block KW_SINO if_stmt { 
      $$ = new If(@1.first_line, @1.first_column, $3, $5, [$7]); 
    }
  ;

while_stmt
  : KW_MIENTRAS LPAREN expression RPAREN block { 
      $$ = new While(@1.first_line, @1.first_column, $3, $5); 
    }
  ;

do_until_stmt
  : KW_HACER block KW_HASTA LPAREN expression RPAREN SEMICOLON { 
      $$ = new DoUntil(@1.first_line, @1.first_column, $2, $5); 
    }
  ;

for_stmt
  : KW_PARA LPAREN stmt expression SEMICOLON stmt RPAREN block { 
      $$ = new For(@1.first_line, @1.first_column, $3, $4, $6, $8); 
    }
  ;

block
  : LBRACE stmt_list RBRACE { $$ = $2; }
  ;

break_stmt
  : KW_ROMPER SEMICOLON { $$ = new Break(@1.first_line, @1.first_column); }
  ;

continue_stmt
  : KW_CONTINUAR SEMICOLON { $$ = new Continue(@1.first_line, @1.first_column); }
  ;

return_stmt
  : KW_RETORNAR SEMICOLON { $$ = new Return(@1.first_line, @1.first_column, null); }
  | KW_RETORNAR expression SEMICOLON { $$ = new Return(@1.first_line, @1.first_column, $2); }
  ;

func_decl
  : KW_FUNCION type IDENTIFIER LPAREN params RPAREN block { 
      $$ = new Func(@1.first_line, @1.first_column, $2, $3, $5, $7); 
    }
  | KW_FUNCION type IDENTIFIER LPAREN RPAREN block { 
      $$ = new Func(@1.first_line, @1.first_column, $2, $3, [], $6); 
    }
  ;

proc_decl
  : KW_PROCEDIMIENTO IDENTIFIER LPAREN params RPAREN block { 
      $$ = new Proc(@1.first_line, @1.first_column, $2, $4, $6); 
    }
  | KW_PROCEDIMIENTO IDENTIFIER LPAREN RPAREN block { 
      $$ = new Proc(@1.first_line, @1.first_column, $2, [], $5); 
    }
  ;

params
  : params COMMA param { 
      if (!$1) $1 = [];
      $1.push($3);
      $$ = $1;
    }
  | param { $$ = [$1]; }
  ;

param
  : type IDENTIFIER { $$ = { type: $1, id: $2, defaultValue: null }; }
  | type IDENTIFIER ASSIGN expression { $$ = { type: $1, id: $2, defaultValue: $4 }; }
  ;

exec_stmt
  : KW_EJECUTAR IDENTIFIER LPAREN args RPAREN SEMICOLON { 
      const callExpr = new Call(@2.first_line, @2.first_column, new Identifier(@2.first_line, @2.first_column, $2), $4);
      $$ = new Execute(@1.first_line, @1.first_column, callExpr); 
    }
  | KW_EJECUTAR IDENTIFIER LPAREN RPAREN SEMICOLON { 
      const callExpr2 = new Call(@2.first_line, @2.first_column, new Identifier(@2.first_line, @2.first_column, $2), []);
      $$ = new Execute(@1.first_line, @1.first_column, callExpr2); 
    }
  ;

expression
  : expression PLUS expression {
      $$ = new Arithmetic($1, $3, ArithmeticOp.PLUS, @1.first_line, @1.first_column);
    }
  | expression MINUS expression {
      $$ = new Arithmetic($1, $3, ArithmeticOp.MINUS, @1.first_line, @1.first_column);
    }
  | expression TIMES expression {
      $$ = new Arithmetic($1, $3, ArithmeticOp.TIMES, @1.first_line, @1.first_column);
    }
  | expression DIV expression {
      $$ = new Arithmetic($1, $3, ArithmeticOp.DIV, @1.first_line, @1.first_column);
    }
  | expression MOD expression {
      $$ = new Arithmetic($1, $3, ArithmeticOp.MOD, @1.first_line, @1.first_column);
    }
  | expression POW expression {
      $$ = new Arithmetic($1, $3, ArithmeticOp.POW, @1.first_line, @1.first_column);
    }
  | expression EQ expression {
      $$ = new Relational($1, $3, RelationalOp.EQ, @1.first_line, @1.first_column);
    }
  | expression NEQ expression {
      $$ = new Relational($1, $3, RelationalOp.NEQ, @1.first_line, @1.first_column);
    }
  | expression LT expression {
      $$ = new Relational($1, $3, RelationalOp.LT, @1.first_line, @1.first_column);
    }
  | expression GT expression {
      $$ = new Relational($1, $3, RelationalOp.GT, @1.first_line, @1.first_column);
    }
  | expression LTE expression {
      $$ = new Relational($1, $3, RelationalOp.LTE, @1.first_line, @1.first_column);
    }
  | expression GTE expression {
      $$ = new Relational($1, $3, RelationalOp.GTE, @1.first_line, @1.first_column);
    }
  | expression AND expression {
      $$ = new Logical($1, $3, LogicalOp.AND, @1.first_line, @1.first_column);
    }
  | expression OR expression {
      $$ = new Logical($1, $3, LogicalOp.OR, @1.first_line, @1.first_column);
    }
  | NOT expression {
      $$ = new Unary($2, UnaryOp.NOT, @1.first_line, @1.first_column);
    }
  | MINUS expression %prec UMINUS {
      $$ = new Unary($2, UnaryOp.MINUS, @1.first_line, @1.first_column);
    }
  | expression QUESTION expression COLON expression {
      $$ = new Ternary($1, $3, $5, @2.first_line, @2.first_column);
    }
  | expression INC {
      $$ = new Postfix($1, PostfixOp.INC, @2.first_line, @2.first_column);
    }
  | expression DEC {
      $$ = new Postfix($1, PostfixOp.DEC, @2.first_line, @2.first_column);
    }
  | LPAREN type RPAREN expression %prec CAST {
      $$ = new Cast(@1.first_line, @1.first_column, $2, $4);
    }
  | LPAREN expression RPAREN %prec UMINUS
    { $$ = $2; }
  | literal {
      $$ = $1;
    }
  | IDENTIFIER {
      $$ = new Identifier(@1.first_line, @1.first_column, $1);
    }
  | IDENTIFIER LPAREN args RPAREN { 
      $$ = new Call(@1.first_line, @1.first_column, new Identifier(@1.first_line, @1.first_column, $1), $3); 
    }
  | IDENTIFIER LPAREN RPAREN { 
      $$ = new Call(@1.first_line, @1.first_column, new Identifier(@1.first_line, @1.first_column, $1), []); 
    }
  | IDENTIFIER idx_list { 
      $$ = new ArrayAccess(@1.first_line, @1.first_column, new Identifier(@1.first_line, @1.first_column, $1), $2); 
    }
  ;

args
  : args COMMA expression { 
      if (!$1) $1 = [];
      $1.push($3);
      $$ = $1;
    }
  | expression { $$ = [$1]; }
  ;

idx_list
  : idx_list LBRACKET expression RBRACKET { 
      if (!$1) $1 = [];
      $1.push($3);
      $$ = $1;
    }
  | LBRACKET expression RBRACKET { $$ = [$2]; }
  ;

literal
  : INTEGER_LITERAL { $$ = new Literal(@1.first_line, @1.first_column, parseInt($1), Type.ENTERO); }
  | DECIMAL_LITERAL { $$ = new Literal(@1.first_line, @1.first_column, parseFloat($1), Type.DECIMAL); }
  | STRING_LITERAL { $$ = new Literal(@1.first_line, @1.first_column, $1.substring(1, $1.length - 1), Type.CADENA); }
  | CHAR_LITERAL { $$ = new Literal(@1.first_line, @1.first_column, $1.charAt(1), Type.CARACTER); }
  | KW_VERDADERO { $$ = new Literal(@1.first_line, @1.first_column, true, Type.BOOLEANO); }
  | KW_FALSO { $$ = new Literal(@1.first_line, @1.first_column, false, Type.BOOLEANO); }
  | LBRACKET expr_list RBRACKET { $$ = new ArrayLiteral(@1.first_line, @1.first_column, $2); }
  | LBRACKET RBRACKET { $$ = new ArrayLiteral(@1.first_line, @1.first_column, []); }
  ;

expr_list
  : expr_list COMMA expression { 
      if (!$1) $1 = [];
      $1.push($3);
      $$ = $1;
    }
  | expression { $$ = [$1]; }
  ;

%%

parser.yy = { errors: [], file: 'main.sc' };