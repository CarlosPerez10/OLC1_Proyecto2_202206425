# UNIVERSIDAD DE SAN CARLOS DE GUATEMALA 

## FACULTAD DE INGENIERÍA

### Lab ORGANIZACION DE LENGUAJES Y COMPILADORES 1

**CATEDRÁTICO:** ING. KEVIN ADIEL LAPOP APACAJA  
**TUTOR ACADÉMICO:** BRANDON ANDY JEFFERSON TEJAXÚN PINCHIYÁ 

---

> **NOMBRE:** [Carlos Javier Pérez Pocón]  
> **CARNÉ:** [2022064025]  
> **SECCIÓN:** C

---

# Gramática BNF - Lenguaje SimpliCode

Este documento presenta la gramática libre de contexto del lenguaje SimpliCode en notación BNF (Backus-Naur Form). La gramática define la sintaxis completa del lenguaje utilizado en el intérprete.

---

## Convenciones de Notación

- `<símbolo>` - Símbolo no terminal
- `'terminal'` - Símbolo terminal (literal o palabra clave)
- `|` - Alternativa (or)
- `ε` - Cadena vacía (epsilon)
- `{ }` - Repetición cero o más veces
- `[ ]` - Elemento opcional (cero o una vez)

---

## Programa Principal

```bnf
<programa> ::= <lista_instrucciones>

<lista_instrucciones> ::= <instruccion> { <instruccion> }
                        | ε
```

---

## Instrucciones

```bnf
<instruccion> ::= <declaracion>
                | <asignacion>
                | <impresion>
                | <estructura_control>
                | <declaracion_funcion>
                | <llamada_funcion_stmt>
                | <declaracion_objeto>
                | <instancia_objeto>
                | <asignacion_atributo>
                | <llamada_metodo_stmt>
                | <incremento_decremento_stmt>
                | <retorno>
                | <detener>
                | <continuar>
```

---

## Declaraciones

### Declaración de Variables Primitivas

```bnf
<declaracion> ::= <tipo_primitivo> <identificador> 'con' 'valor' <expresion> ';'
                | <tipo_primitivo> <identificador> ';'
```

### Declaración de Listas

```bnf
<declaracion_lista> ::= 'lista' '<' <tipo_primitivo> '>' <identificador> 'con' 'valor' <lista_literal> ';'
                      | 'lista' '<' <tipo_primitivo> '>' <identificador> ';'

<lista_literal> ::= 'lista' '[' <lista_expresiones> ']'
                  | 'lista' '[' ']'

<lista_expresiones> ::= <expresion> { ',' <expresion> }
```

### Declaración de Vectores

```bnf
<declaracion_vector> ::= 'vector' '<' <tipo_primitivo> '>' <identificador> 'con' 'valor' 'vector' 'de' <expresion> ';'
                       | 'vector' '<' <tipo_primitivo> '>' <identificador> ';'
```

### Declaración de Objetos

```bnf
<declaracion_objeto> ::= 'objeto' <identificador_tipo> '{' <seccion_atributos> <seccion_metodos> '}'

<seccion_atributos> ::= 'atributos' ':' <lista_atributos>
                      | ε

<lista_atributos> ::= <atributo> { ',' <atributo> }

<atributo> ::= <tipo_primitivo> <identificador>

<seccion_metodos> ::= 'metodos' ':' <lista_metodos>
                    | ε

<lista_metodos> ::= <metodo> { <metodo> }

<metodo> ::= <identificador> '(' <lista_parametros> ')' <bloque>
```

### Instancia de Objeto

```bnf
<instancia_objeto> ::= <identificador_tipo> <identificador> 'con' 'valor' 'nuevo' <identificador_tipo> '(' <lista_argumentos> ')' ';'
```

---

## Asignaciones

### Asignación de Variables

```bnf
<asignacion> ::= <identificador> '=' <expresion> ';'
```

### Asignación de Elementos de Lista

```bnf
<asignacion_lista> ::= <identificador> '[' <expresion> ']' '=' <expresion> ';'
```

### Asignación de Elementos de Vector

```bnf
<asignacion_vector> ::= <identificador> '[' <expresion> ']' '=' <expresion> ';'
```

### Asignación de Atributos

```bnf
<asignacion_atributo> ::= <identificador> '.' <identificador> '=' <expresion> ';'
```

---

## Funciones

### Declaración de Función

```bnf
<declaracion_funcion> ::= 'funcion' <tipo_retorno> <identificador> '(' <lista_parametros> ')' <bloque>
                        | 'funcion' 'void' <identificador> '(' <lista_parametros> ')' <bloque>

<tipo_retorno> ::= <tipo_primitivo>

<lista_parametros> ::= <parametro> { ',' <parametro> }
                     | ε

<parametro> ::= <tipo_primitivo> <identificador>
```

### Llamada a Función

```bnf
<llamada_funcion> ::= 'ejecutar' <identificador> '(' <lista_argumentos> ')'

<llamada_funcion_stmt> ::= <llamada_funcion> ';'

<lista_argumentos> ::= <expresion> { ',' <expresion> }
                     | ε
```

### Llamada a Método

```bnf
<llamada_metodo> ::= <identificador> '.' <identificador> '(' <lista_argumentos> ')'

<llamada_metodo_stmt> ::= <llamada_metodo> ';'
```

---

## Estructuras de Control

```bnf
<estructura_control> ::= <condicional_si>
                       | <bucle_mientras>
                       | <bucle_hacer_mientras>
                       | <bucle_para>
                       | <seleccion_elegir>
```

### Condicional Si

```bnf
<condicional_si> ::= 'si' '(' <expresion> ')' <bloque> [ <sino> ]

<sino> ::= 'sino' <bloque>
         | 'sino' <condicional_si>
```

### Bucle Mientras

```bnf
<bucle_mientras> ::= 'mientras' '(' <expresion> ')' <bloque>
```

### Bucle Hacer Mientras

```bnf
<bucle_hacer_mientras> ::= 'hacer' <bloque> 'mientras' '(' <expresion> ')' ';'
```

### Bucle Para

```bnf
<bucle_para> ::= 'para' '(' <inicializacion_para> ';' <expresion> ';' <actualizacion_para> ')' <bloque>

<inicializacion_para> ::= <declaracion_sin_puntoycoma>
                        | <asignacion_sin_puntoycoma>

<declaracion_sin_puntoycoma> ::= <tipo_primitivo> <identificador> 'con' 'valor' <expresion>

<asignacion_sin_puntoycoma> ::= <identificador> '=' <expresion>

<actualizacion_para> ::= <asignacion_sin_puntoycoma>
                       | <incremento_decremento_expr>
```

### Selección Elegir (Switch)

```bnf
<seleccion_elegir> ::= 'elegir' '(' <expresion> ')' '{' <lista_casos> [ <caso_defecto> ] '}'

<lista_casos> ::= <caso> { <caso> }

<caso> ::= 'caso' <expresion> 'flecha' <lista_instrucciones>

<caso_defecto> ::= 'defecto' 'flecha' <lista_instrucciones>
```

---

## Bloque de Instrucciones

```bnf
<bloque> ::= '{' <lista_instrucciones> '}'
```

---

## Impresión

```bnf
<impresion> ::= 'imprimir' <expresion> ';'
              | 'imprimir' 'nl' <expresion> ';'
```

---

## Control de Flujo

```bnf
<retorno> ::= 'retornar' <expresion> ';'
            | 'retornar' ';'

<detener> ::= 'detener' ';'

<continuar> ::= 'continuar' ';'
```

---

## Incremento y Decremento

```bnf
<incremento_decremento_stmt> ::= <identificador> '++' ';'
                               | <identificador> '--' ';'

<incremento_decremento_expr> ::= <identificador> '++'
                               | <identificador> '--'
```

---

## Expresiones

```bnf
<expresion> ::= <expresion_logica>
```

### Expresiones Lógicas

```bnf
<expresion_logica> ::= <expresion_relacional> { <operador_logico> <expresion_relacional> }

<operador_logico> ::= '&&' | '||'
```

### Expresiones Relacionales

```bnf
<expresion_relacional> ::= <expresion_aritmetica> { <operador_relacional> <expresion_aritmetica> }

<operador_relacional> ::= '==' | '!=' | '<' | '>' | '<=' | '>='
```

### Expresiones Aritméticas

```bnf
<expresion_aritmetica> ::= <termino> { <operador_aditivo> <termino> }

<operador_aditivo> ::= '+' | '-'

<termino> ::= <factor> { <operador_multiplicativo> <factor> }

<operador_multiplicativo> ::= '*' | '/' | '%'

<factor> ::= <base> { '^' <base> }

<base> ::= <expresion_unaria>
```

### Expresiones Unarias

```bnf
<expresion_unaria> ::= '!' <expresion_unaria>
                     | '-' <expresion_unaria>
                     | <expresion_postfija>
```

### Expresiones Postfijas

```bnf
<expresion_postfija> ::= <expresion_primaria> { <sufijo> }

<sufijo> ::= '[' <expresion> ']'
           | '.' <identificador>
           | '.' <llamada_metodo_inline>
           | '++'
           | '--'

<llamada_metodo_inline> ::= <identificador> '(' <lista_argumentos> ')'
```

### Expresiones Primarias

```bnf
<expresion_primaria> ::= <literal>
                       | <identificador>
                       | <llamada_funcion>
                       | <funcion_nativa>
                       | <casting>
                       | <lista_literal>
                       | 'este' '.' <identificador>
                       | '(' <expresion> ')'
```

---

## Literales

```bnf
<literal> ::= <literal_entero>
            | <literal_decimal>
            | <literal_cadena>
            | <literal_caracter>
            | <literal_booleano>

<literal_entero> ::= <digito> { <digito> }

<literal_decimal> ::= <digito> { <digito> } '.' <digito> { <digito> }

<literal_cadena> ::= '"' { <caracter_cadena> } '"'

<literal_caracter> ::= "'" <caracter_simple> "'"

<literal_booleano> ::= 'verdadero' | 'falso'
```

---

## Funciones Nativas

```bnf
<funcion_nativa> ::= 'toLower' '(' <expresion> ')'
                   | 'toUpper' '(' <expresion> ')'
                   | 'length' '(' <expresion> ')'
                   | 'truncate' '(' <expresion> ')'
                   | 'round' '(' <expresion> ')'
                   | 'typeof' '(' <expresion> ')'
```

---

## Conversión de Tipos (Casting)

```bnf
<casting> ::= <tipo_primitivo> '(' <expresion> ')'
```

---

## Tipos de Datos

```bnf
<tipo_primitivo> ::= 'entero'
                   | 'decimal'
                   | 'cadena'
                   | 'caracter'
                   | 'booleano'
```

---

## Identificadores

```bnf
<identificador> ::= <letra> { <letra> | <digito> | '_' }

<identificador_tipo> ::= <letra_mayuscula> { <letra> | <digito> | '_' }

<letra> ::= 'a' | 'b' | ... | 'z' | 'A' | 'B' | ... | 'Z'

<letra_mayuscula> ::= 'A' | 'B' | ... | 'Z'

<digito> ::= '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
```

---

## Comentarios

Los comentarios no forman parte de la gramática formal pero son reconocidos por el analizador léxico:

```bnf
<comentario_linea> ::= '//' { <cualquier_caracter_excepto_salto_linea> }

<comentario_bloque> ::= '/*' { <cualquier_caracter> } '*/'
```

---

## Palabras Reservadas

Las siguientes palabras están reservadas en el lenguaje SimpliCode:

- **Tipos de datos:** `entero`, `decimal`, `cadena`, `caracter`, `booleano`, `void`
- **Estructuras de datos:** `lista`, `vector`, `objeto`
- **Estructuras de control:** `si`, `sino`, `mientras`, `hacer`, `para`, `elegir`, `caso`, `defecto`
- **Control de flujo:** `detener`, `continuar`, `retornar`
- **Funciones:** `funcion`, `ejecutar`
- **Objetos:** `nuevo`, `este`, `atributos`, `metodos`
- **Impresión:** `imprimir`, `nl`
- **Booleanos:** `verdadero`, `falso`
- **Funciones nativas:** `toLower`, `toUpper`, `length`, `truncate`, `round`, `typeof`
- **Palabras clave:** `con`, `valor`, `de`, `flecha`

---

## Operadores

### Operadores Aritméticos
- Suma: `+`
- Resta: `-`
- Multiplicación: `*`
- División: `/`
- Módulo: `%`
- Potencia: `^`

### Operadores Relacionales
- Igual: `==`
- Diferente: `!=`
- Menor que: `<`
- Mayor que: `>`
- Menor o igual: `<=`
- Mayor o igual: `>=`

### Operadores Lógicos
- AND lógico: `&&`
- OR lógico: `||`
- NOT lógico: `!`

### Operadores de Incremento/Decremento
- Incremento: `++`
- Decremento: `--`

### Operadores de Acceso
- Acceso a índice: `[` `]`
- Acceso a atributo/método: `.`

---

## Símbolos de Puntuación

- Punto y coma: `;`
- Coma: `,`
- Paréntesis: `(` `)`
- Llaves: `{` `}`
- Corchetes: `[` `]`
- Dos puntos: `:`
- Asignación: `=`
- Flecha: `flecha` (palabra clave en casos de switch)

---

## Precedencia de Operadores (De Mayor a Menor)

1. Llamada a función, acceso a índice `[]`, acceso a atributo `.`
2. Incremento/decremento postfijo `++`, `--`
3. Operador unario `-`, `!`
4. Potencia `^` (asociatividad derecha)
5. Multiplicación `*`, División `/`, Módulo `%`
6. Suma `+`, Resta `-`
7. Relacionales `<`, `>`, `<=`, `>=`
8. Igualdad `==`, `!=`
9. AND lógico `&&`
10. OR lógico `||`
11. Asignación `=` (asociatividad derecha)

---

## Ejemplos de Producciones Completas

### Ejemplo 1: Declaración de Variable con Asignación

```
<instruccion>
  └─ <declaracion>
       └─ <tipo_primitivo> <identificador> 'con' 'valor' <expresion> ';'
            └─ 'entero' 'numero' 'con' 'valor' <expresion> ';'
                 └─ <expresion>
                      └─ <expresion_aritmetica>
                           └─ <termino>
                                └─ <factor>
                                     └─ <base>
                                          └─ <expresion_primaria>
                                               └─ <literal>
                                                    └─ <literal_entero>
                                                         └─ '10'
```

### Ejemplo 2: Bucle Mientras

```
<instruccion>
  └─ <estructura_control>
       └─ <bucle_mientras>
            └─ 'mientras' '(' <expresion> ')' <bloque>
                 └─ <expresion>
                      └─ <expresion_relacional>
                           └─ <expresion_aritmetica> '<' <expresion_aritmetica>
                                └─ <identificador> '<' <literal_entero>
                                     └─ 'contador' '<' '10'
```

### Ejemplo 3: Declaración de Función

```
<instruccion>
  └─ <declaracion_funcion>
       └─ 'funcion' <tipo_retorno> <identificador> '(' <lista_parametros> ')' <bloque>
            └─ 'funcion' 'entero' 'suma' '(' <parametro> ',' <parametro> ')' <bloque>
                 └─ <parametro>
                      └─ <tipo_primitivo> <identificador>
                           └─ 'entero' 'a'
                 └─ <parametro>
                      └─ <tipo_primitivo> <identificador>
                           └─ 'entero' 'b'
                 └─ <bloque>
                      └─ '{' <lista_instrucciones> '}'
                           └─ <instruccion>
                                └─ <retorno>
                                     └─ 'retornar' <expresion> ';'
                                          └─ <expresion_aritmetica>
                                               └─ 'a' '+' 'b'
```

### Ejemplo 4: Declaración de Objeto

```
<instruccion>
  └─ <declaracion_objeto>
       └─ 'objeto' <identificador_tipo> '{' <seccion_atributos> <seccion_metodos> '}'
            └─ 'objeto' 'Persona' '{' <seccion_atributos> <seccion_metodos> '}'
                 └─ <seccion_atributos>
                      └─ 'atributos' ':' <lista_atributos>
                           └─ <atributo> ',' <atributo>
                                └─ 'cadena' 'nombre'
                                └─ 'entero' 'edad'
                 └─ <seccion_metodos>
                      └─ 'metodos' ':' <lista_metodos>
                           └─ <metodo>
                                └─ 'saludar' '(' ')' <bloque>
                                     └─ '{' <lista_instrucciones> '}'
                                          └─ <impresion>
                                               └─ 'imprimir' 'nl' <expresion> ';'
```

---

## Notas sobre la Gramática

1. **Ambigüedad:** Esta gramática ha sido diseñada para minimizar ambigüedades mediante la definición clara de precedencia de operadores.

2. **Asociatividad:** 
   - Los operadores aritméticos y lógicos son asociativos por la izquierda
   - El operador de potencia `^` es asociativo por la derecha
   - El operador de asignación `=` es asociativo por la derecha

3. **Anidamiento:** El lenguaje permite anidamiento arbitrario de:
   - Bloques de instrucciones
   - Expresiones
   - Estructuras de control
   - Llamadas a funciones

4. **Tipos:** El sistema de tipos es estático con conversión explícita (casting) e implícita en ciertos casos.

5. **Ámbito:** Las variables tienen ámbito léxico (basado en bloques). Las funciones se declaran en ámbito global o local.

6. **Objetos:** Los objetos son tipos definidos por el usuario con atributos y métodos. La instanciación usa la palabra clave `nuevo`.

7. **Listas y Vectores:**
   - Las listas son dinámicas y pueden crecer
   - Los vectores tienen tamaño fijo definido en la declaración
   - Ambos soportan tipos genéricos

---

**Fin de la Gramática BNF**