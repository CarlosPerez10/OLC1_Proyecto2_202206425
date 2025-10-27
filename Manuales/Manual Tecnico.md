# UNIVERSIDAD DE SAN CARLOS DE GUATEMALA 

## FACULTAD DE INGENIERÍA

### Lab ORGANIZACION DE LENGUAJES Y COMPILADORES 1

**CATEDRÁTICO:** ING. KEVIN ADIEL LAPOP APACAJA 
**TUTOR ACADÉMICO:** BRANDON ANDY JEFFERSON TEJAXÚN PINCHIYÁ 

---

> **NOMBRE:** [Carlos Javier Pérez Pocón]  
> **CARNÉ:** [202206425]   
> **SECCIÓN:** C

---

## Manual Técnico — Interpete

Este documento contiene la información necesaria para el mantenimiento futuro del proyecto presente en este repositorio. Describe el lenguaje SimpliCode, las herramientas utilizadas, la arquitectura del sistema, los archivos y las funciones clave, y los pasos para compilar, regenerar el parser y ejecutar el sistema localmente.

**Nota:** Este repositorio contiene un backend (Node.js + TypeScript + Jison) y un frontend (HTML + CSS + JavaScript + CodeMirror). El backend expone endpoints REST para procesar código, generar AST y gestionar símbolos/errores.

---

## Resumen del Proyecto

Este proyecto implementa un intérprete completo para la asignatura de Organización de Lenguajes y Compiladores 1 (OLC1). Contiene:

- **Backend en TypeScript** que expone endpoints REST para:
  - Interpretar y ejecutar código SimpliCode
  - Generar AST (Abstract Syntax Tree)
  - Administrar entornos y tablas de símbolos anidados
  - Reportar errores léxicos, sintácticos y semánticos
  - Gestionar tipos primitivos (entero, decimal, cadena, caracter, booleano)
  - Gestionar tipos compuestos (listas, vectores, objetos)
  - Ejecutar funciones con parámetros y retorno
  - Soportar estructuras de control (si, mientras, hacer mientras, para, elegir)
  - Implementar métodos de objetos y atributos
  - Proporcionar funciones nativas (toLower, toUpper, length, truncate, round, typeof)

- **Analizador sintáctico** generado con Jison (archivo fuente: `Backend/src/interpreter/grammar/grammar.jison`)

- **Frontend con CodeMirror** que:
  - Consume la API REST del backend
  - Muestra consola de salida
  - Presenta tabla de símbolos con entorno, tipo de símbolo y ubicación
  - Visualiza tabla de errores por tipo
  - Permite visualización del AST en formato JSON
  - Ofrece sidebar lateral con botones de acción
  - Gestiona apertura y guardado de archivos de código

---

## Lenguajes y Versiones Recomendadas

- **Node.js** 18.x LTS (versión utilizada: v18.18.2)
- **npm** v9+ (incluido con Node.js)
- **TypeScript** 5.9.3 (configurado en `Backend/tsconfig.json`)
- **Jison** 0.4.18 (para generar `grammar.js`)
- **Express** 4.21.2 (servidor HTTP REST)
- **CodeMirror** 5.x (editor de código en frontend)

---

## Herramientas y Dependencias Principales

### Backend
- **TypeScript (tsc)** - Transpilador TypeScript a JavaScript
- **Jison** - Generador de parser a partir de `grammar.jison`
- **Express** 4.21.2 - Servidor HTTP REST
- **CORS** 2.8.5 - Middleware para permitir peticiones desde el frontend
- **ts-node** 10.9.2 - Ejecución directa de TypeScript en desarrollo

### Frontend
- **HTML5 + CSS3** - Estructura y estilos
- **JavaScript ES6+** - Lógica de la aplicación
- **CodeMirror** 5.65.18 - Editor de código con resaltado de sintaxis
- **Express** 4.21.2 - Servidor estático para archivos del frontend

---

## Estructura del Proyecto

```
compi/
│
├── Backend/                                    # Servidor Node.js + TypeScript
│   ├── package.json                            # Dependencias y scripts del backend
│   ├── tsconfig.json                           # Configuración TypeScript
│   ├── ast-output.json                         # Archivo de salida del AST (generado)
│   │
│   ├── src/                                    # Código fuente TypeScript
│   │   ├── app.ts                              # Configuración Express y rutas
│   │   ├── server.ts                           # Punto de entrada del servidor
│   │   ├── test-parser.js                      # Script de prueba del parser
│   │   │
│   │   ├── controllers/                        # Controladores de la API
│   │   │   └── interpreter.controller.ts       # Maneja solicitudes de interpretación
│   │   │
│   │   ├── services/                           # Lógica de negocio
│   │   │   └── interpreter.service.ts          # Servicio de interpretación y ejecución
│   │   │
│   │   ├── routes/                             # Definición de rutas REST
│   │   │   └── interpreter.routes.ts           # Rutas /api/interpret, /api/symbols, etc.
│   │   │
│   │   ├── utils/                              # Utilidades y reportes
│   │   │   ├── ast-visualizer.ts               # Generador de visualización del AST
│   │   │   └── report-generator.ts             # Generador de reportes (símbolos, errores)
│   │   │
│   │   └── interpreter/                        # Núcleo del intérprete
│   │       ├── interpreter.ts                  # Orquestador principal del intérprete
│   │       ├── lexical-analyzer.ts             # Analizador léxico (tokenización)
│   │       ├── parser.ts                       # Wrapper del parser Jison
│   │       │
│   │       ├── grammar/                        # Gramática y parser generado
│   │       │   ├── grammar.jison               # Definición de gramática (fuente)
│   │       │   └── grammar.js                  # Parser generado por Jison
│   │       │
│   │       ├── symbols/                        # Gestión de símbolos y entornos
│   │       │   ├── environment.ts              # Tabla de símbolos con ámbitos anidados
│   │       │   └── symbol.ts                   # Clase Symbol (id, tipo, valor, etc.)
│   │       │
│   │       ├── error/                          # Manejo de errores
│   │       │   └── error.ts                    # Clase Error con línea, columna y tipo
│   │       │
│   │       ├── types/                          # Sistema de tipos
│   │       │   ├── type.ts                     # Enum de tipos primitivos
│   │       │   ├── list-type.ts                # Tipo Lista genérica
│   │       │   └── object-type.ts              # Tipo Objeto con atributos y métodos
│   │       │
│   │       └── ast/                            # Clases del Árbol Sintáctico Abstracto
│   │           │
│   │           ├── expressions/                # Nodos de expresiones
│   │           │   ├── expression.ts           # Clase base abstracta Expression
│   │           │   ├── literal.ts              # Literales (entero, decimal, cadena, etc.)
│   │           │   ├── identifier.ts           # Acceso a identificadores
│   │           │   ├── arithmetic-operation.ts # Operaciones aritméticas (+, -, *, /, %, ^)
│   │           │   ├── relational-operation.ts # Operaciones relacionales (==, !=, <, >, <=, >=)
│   │           │   ├── logical-operation.ts    # Operaciones lógicas (&&, ||, !)
│   │           │   ├── cast-expression.ts      # Conversión de tipos (casting)
│   │           │   ├── inc-dec-expression.ts   # Incremento/decremento (++, --)
│   │           │   ├── list-literal.ts         # Lista literal [elem1, elem2, ...]
│   │           │   ├── list-access.ts          # Acceso a elemento de lista (lista[index])
│   │           │   ├── vector-access.ts        # Acceso a elemento de vector (vector[index])
│   │           │   ├── attribute-access.ts     # Acceso a atributo de objeto (obj.attr)
│   │           │   └── native-functions.ts     # Funciones nativas (toLower, toUpper, etc.)
│   │           │
│   │           └── statements/                 # Nodos de instrucciones
│   │               ├── statement.ts            # Clase base abstracta Statement
│   │               ├── declaration.ts          # Declaración de variables
│   │               ├── assignment.ts           # Reasignación de variables
│   │               ├── print.ts                # Instrucción imprimir/imprimir nl
│   │               ├── if-statement.ts         # Condicional si
│   │               ├── while-statement.ts      # Bucle mientras
│   │               ├── do-while-statement.ts   # Bucle hacer mientras
│   │               ├── for-statement.ts        # Bucle para
│   │               ├── switch-statement.ts     # Selección elegir (case/default)
│   │               ├── break-continue-statements.ts # Break y Continue
│   │               ├── return-statement.ts     # Retorno de función
│   │               ├── function-declaration.ts # Declaración de función
│   │               ├── function-call.ts        # Llamada a función (ejecutar)
│   │               ├── parameter.ts            # Parámetro de función
│   │               ├── inc-dec-statement.ts    # Incremento/decremento como instrucción
│   │               ├── list-declaration.ts     # Declaración de lista
│   │               ├── list-assignment.ts      # Asignación a elemento de lista
│   │               ├── vector-declaration.ts   # Declaración de vector
│   │               ├── vector-assignment.ts    # Asignación a elemento de vector
│   │               ├── object-declaration.ts   # Declaración de objeto (clase)
│   │               ├── object-instance.ts      # Instancia de objeto (nuevo)
│   │               ├── attribute.ts            # Definición de atributo de objeto
│   │               ├── attribute-assignment.ts # Asignación a atributo de objeto
│   │               ├── method.ts               # Definición de método de objeto
│   │               ├── method-declaration.ts   # Declaración de método
│   │               └── method-call.ts          # Llamada a método (obj.metodo())
│   │
│   └── dist/                                   # Código JavaScript compilado (generado por tsc)
│       ├── app.js
│       ├── server.js
│       ├── interpreter/
│       └── [otros archivos .js transpilados]
│
├── Frontend/                                   # Aplicación web estática
│   ├── package.json                            # Dependencias del servidor frontend
│   ├── server.js                               # Servidor Express para archivos estáticos
│   │
│   └── public/                                 # Archivos públicos servidos
│       ├── index.html                          # Página principal de la aplicación
│       │
│       ├── css/                                # Hojas de estilo
│       │   └── styles.css                      # Estilos personalizados (sidebar, modales, tablas)
│       │
│       └── js/                                 # Scripts del frontend
│           └── editor.js                       # Lógica del editor, ejecución y reportes
│
└── Manuales/                                   # Documentación del proyecto
    ├── GramaticaBNF.md                         # Gramática BNF del lenguaje SimpliCode
    ├── Manual Usuario.md                       # Manual del usuario final
    └── Manual Tecnico.md                       # Este documento
```

---

## Descripción de Directorios Clave

### Backend (Backend/)

#### **src/app.ts**
Archivo de configuración del servidor Express. Define:
- Configuración de CORS para permitir peticiones desde `http://localhost:8080`
- Middlewares (JSON parser, text parser)
- Registro de rutas principales (`/api/interpret`, `/api/symbols`, `/api/errors`, `/api/ast`)
- Manejo de errores global

#### **src/server.ts**
Punto de entrada del servidor backend:
- Inicia el servidor Express en el puerto 3000
- Imprime mensaje de confirmación en consola

#### **src/controllers/interpreter.controller.ts**
Controlador que maneja las peticiones HTTP:
- **POST /api/interpret**: Recibe código fuente, ejecuta el intérprete, retorna salida y AST
- **GET /api/symbols**: Retorna tabla de símbolos formateada
- **GET /api/errors**: Retorna lista de errores encontrados
- **GET /api/ast**: Retorna representación JSON del AST

#### **src/services/interpreter.service.ts**
Servicio de lógica de negocio que:
- Orquesta el flujo de análisis léxico, sintáctico y semántico
- Ejecuta el código fuente en el intérprete
- Gestiona el entorno global y símbolos
- Acumula errores durante el análisis y ejecución
- Genera reportes de salida, símbolos y AST

#### **src/routes/interpreter.routes.ts**
Define las rutas REST y las vincula con el controlador:
- `POST /api/interpret` -> `interpreterController.interpret`
- `GET /api/symbols` -> `interpreterController.getSymbols`
- `GET /api/errors` -> `interpreterController.getErrors`
- `GET /api/ast` -> `interpreterController.getAST`

#### **src/utils/ast-visualizer.ts**
Generador de visualización del AST:
- Recorre el AST recursivamente
- Genera representación en formato JSON estructurado
- Incluye información de tipo de nodo, valor y nodos hijos

#### **src/utils/report-generator.ts**
Generador de reportes:
- **Reporte de Símbolos**: Extrae símbolos del entorno global y los formatea con columnas (ID, Tipo, Tipo de Dato, Entorno, Valor, Línea, Columna)
- **Reporte de Errores**: Formatea errores con columnas (Tipo, Descripción, Línea, Columna)
- Genera HTML con tablas estilizadas para inyectar en modales del frontend

#### **src/interpreter/interpreter.ts**
Orquestador principal del intérprete:
- Inicializa entorno global
- Ejecuta cada instrucción del AST de forma secuencial
- Captura salidas del programa (imprimir/imprimir nl)
- Maneja flujos de control (break, continue, return)
- Gestiona errores semánticos durante la ejecución

#### **src/interpreter/lexical-analyzer.ts**
Analizador léxico (tokenización):
- Interfaz con el parser Jison generado
- Identifica tokens del lenguaje SimpliCode
- Reporta errores léxicos (caracteres no reconocidos)

#### **src/interpreter/parser.ts**
Wrapper del parser generado por Jison:
- Expone método `parse(input: string)` que retorna el AST
- Maneja errores sintácticos y los registra

#### **src/interpreter/grammar/grammar.jison**
Definición de la gramática del lenguaje SimpliCode:
- Tokens (palabras clave, operadores, literales)
- Precedencia y asociatividad de operadores
- Reglas de producción (BNF)
- Acciones semánticas que crean nodos del AST

**Nota:** Este archivo es la fuente principal. Cualquier cambio en la sintaxis del lenguaje debe realizarse aquí.

#### **src/interpreter/grammar/grammar.js**
Parser generado automáticamente por Jison a partir de `grammar.jison`:
- Implementa autómata de estados (LR parser)
- No debe editarse manualmente
- Regenerar con `npm run compile-grammar` después de modificar `grammar.jison`

#### **src/interpreter/symbols/environment.ts**
Gestión de entornos y tabla de símbolos:
- Implementa tabla de símbolos jerárquica con ámbitos anidados
- API principal:
  - `declareVariable(symbol: Symbol)`: Registra variable en entorno actual
  - `getVariable(id: string)`: Busca variable en entorno actual y padres
  - `setVariable(id: string, value: any)`: Reasigna valor de variable existente
  - `declareFunction(id: string, func: FunctionDeclaration)`: Registra función
  - `getFunction(id: string)`: Recupera función por nombre
- Mantiene referencia al entorno padre para búsquedas en cascada

#### **src/interpreter/symbols/symbol.ts**
Clase Symbol que representa un símbolo en la tabla:
- **Propiedades:**
  - `id: string` - Nombre del símbolo
  - `type: Type` - Tipo de dato (ENTERO, DOUBLE, CADENA, etc.)
  - `value: any` - Valor actual
  - `symbolType: SymbolType` - Tipo de símbolo (VARIABLE, FUNCION, PARAMETRO)
  - `line: number` - Línea de declaración
  - `column: number` - Columna de declaración

#### **src/interpreter/error/error.ts**
Clase Error para representar errores del análisis:
- **Propiedades:**
  - `type: ErrorType` - Tipo de error (LEXICO, SINTACTICO, SEMANTICO)
  - `message: string` - Descripción del error
  - `line: number` - Línea donde ocurrió
  - `column: number` - Columna donde ocurrió

#### **src/interpreter/types/type.ts**
Enum de tipos de datos primitivos:
- `ENTERO` - Números enteros
- `DOUBLE` - Números decimales
- `CADENA` - Texto
- `CARACTER` - Un solo carácter
- `BOOLEANO` - Verdadero/falso
- `VOID` - Sin valor de retorno

#### **src/interpreter/types/list-type.ts**
Clase ListType para representar listas genéricas:
- Almacena tipo de elementos de la lista
- Gestiona operaciones de acceso y modificación de elementos

#### **src/interpreter/types/object-type.ts**
Clase ObjectType para representar objetos definidos por el usuario:
- Almacena definición de atributos y métodos
- Gestiona instancias de objetos
- Resuelve acceso a atributos y llamadas a métodos

#### **src/interpreter/ast/expressions/**
Contiene clases de nodos de expresiones del AST. Cada una implementa:
- `evaluate(environment: Environment)`: Evalúa la expresión y retorna un valor
- `getType(environment: Environment)`: Retorna el tipo de dato de la expresión

**Clases principales:**
- **expression.ts**: Clase base abstracta
- **literal.ts**: Valores literales (5, 3.14, "hola", 'A', verdadero)
- **identifier.ts**: Acceso a variables (recupera valor del entorno)
- **arithmetic-operation.ts**: Operaciones aritméticas binarias (+, -, *, /, %, ^)
- **relational-operation.ts**: Comparaciones (==, !=, <, >, <=, >=)
- **logical-operation.ts**: Operaciones lógicas (&&, ||, !)
- **cast-expression.ts**: Conversión de tipos (entero a decimal, caracter a entero, etc.)
- **inc-dec-expression.ts**: Incremento/decremento postfijo (x++, x--)
- **list-literal.ts**: Lista literal `[elem1, elem2, ...]`
- **list-access.ts**: Acceso a elemento `lista[index]`
- **vector-access.ts**: Acceso a elemento `vector[index]`
- **attribute-access.ts**: Acceso a atributo `objeto.atributo`
- **native-functions.ts**: Funciones nativas (toLower, toUpper, length, truncate, round, typeof)

#### **src/interpreter/ast/statements/**
Contiene clases de nodos de instrucciones del AST. Cada una implementa:
- `execute(environment: Environment)`: Ejecuta la instrucción (puede modificar entorno o flujo de control)

**Clases principales:**
- **statement.ts**: Clase base abstracta
- **declaration.ts**: Declaración de variables (`tipo id con valor expr;`)
- **assignment.ts**: Reasignación (`id = expr;`)
- **print.ts**: Impresión (`imprimir expr;` o `imprimir nl expr;`)
- **if-statement.ts**: Condicional (`si (cond) { ... }`)
- **while-statement.ts**: Bucle mientras (`mientras (cond) { ... }`)
- **do-while-statement.ts**: Bucle hacer mientras (`hacer { ... } mientras (cond);`)
- **for-statement.ts**: Bucle para (`para (init; cond; inc) { ... }`)
- **switch-statement.ts**: Selección múltiple (`elegir (expr) { caso ... }`)
- **break-continue-statements.ts**: Control de flujo (detener, continuar)
- **return-statement.ts**: Retorno de función (`retornar expr;`)
- **function-declaration.ts**: Declaración de función (`funcion tipo id(params) { ... }`)
- **function-call.ts**: Llamada a función (`ejecutar id(args)`)
- **parameter.ts**: Parámetro de función
- **inc-dec-statement.ts**: Incremento/decremento como instrucción (`x++;`)
- **list-declaration.ts**: Declaración de lista (`lista<tipo> id con valor lista [...]`)
- **list-assignment.ts**: Asignación a elemento de lista (`lista[index] = expr;`)
- **vector-declaration.ts**: Declaración de vector (`vector<tipo> id con valor vector de tamaño`)
- **vector-assignment.ts**: Asignación a elemento de vector (`vector[index] = expr;`)
- **object-declaration.ts**: Declaración de objeto (`objeto Nombre { atributos: ... metodos: ... }`)
- **object-instance.ts**: Instancia de objeto (`Tipo id con valor nuevo Tipo(...)`)
- **attribute.ts**: Definición de atributo de objeto
- **attribute-assignment.ts**: Asignación a atributo (`objeto.attr = expr;`)
- **method.ts**: Definición de método de objeto
- **method-declaration.ts**: Declaración de método en objeto
- **method-call.ts**: Llamada a método (`objeto.metodo(args)`)

---

### Frontend (Frontend/public/)

#### **index.html**
Página principal de la aplicación:
- Estructura HTML con sidebar lateral izquierdo
- Área de editor de código (CodeMirror)
- Consola de salida
- Modales para reportes (símbolos, errores, AST)
- Carga scripts y estilos necesarios

**Estructura visual:**
<!-- Imagen de la interfaz mostrando sidebar izquierdo, editor central y consola derecha -->
![Interfaz principal con sidebar, editor CodeMirror y consola de salida](imagenes/interfaz_principal.png)

#### **css/styles.css**
Hoja de estilos personalizada:
- **Sidebar lateral**: Fondo degradado oscuro, botones verticales con colores distintivos
- **Botones**: Gradientes de colores (naranja para Ejecutar, cyan para Nuevo, verde para Guardar, azul para Abrir, amarillo/rosa para Reportes)
- **Editor y Consola**: Contenedores con bordes redondeados, fondos oscuros y tipografía monoespaciada
- **Modales**: Ventanas emergentes con fondo semitransparente, contenido centrado y botón de cierre
- **Tablas de reportes**: Diseño con encabezados fijos, filas alternadas y scroll vertical
- **Responsive**: En pantallas pequeñas el sidebar pasa a topbar horizontal

**Sidebar y botones:**
<!-- Imagen del sidebar con botones de acción -->
![Sidebar izquierdo con botones Ejecutar, Nuevo, Guardar, Abrir y Reportes](imagenes/sidebar_botones.png)

#### **js/editor.js**
Lógica principal del frontend:
- **Inicialización de CodeMirror**: Configuración del editor con resaltado de sintaxis, numeración de líneas y autoindentación
- **Event listeners**: Manejo de clics en botones (Ejecutar, Nuevo, Guardar, Abrir, Reportes)
- **Funciones de API**:
  - `executeCode()`: Envía código al backend vía POST /api/interpret, muestra salida en consola
  - `showSymbolsReport()`: Obtiene y muestra tabla de símbolos en modal
  - `showErrorsReport()`: Obtiene y muestra tabla de errores en modal
  - `showASTReport()`: Obtiene y muestra representación JSON del AST en modal
- **Gestión de archivos**:
  - `newFile()`: Limpia el editor y consola
  - `saveFile()`: Descarga el contenido del editor como archivo `.txt`
  - `openFile()`: Carga archivo seleccionado por el usuario en el editor
- **Gestión de modales**: Abre y cierra modales de reportes

**Ejemplo de ejecución:**
<!-- Imagen del editor con código y consola mostrando resultados -->
![Editor con código SimpliCode ejecutado y salida en consola](imagenes/ejecucion_codigo.png)

---

## Archivos y Funciones Clave (Mantenimiento)

### Backend

#### **grammar.jison - Modificar la Sintaxis del Lenguaje**
- Ubicación: `Backend/src/interpreter/grammar/grammar.jison`
- Editarhis grammar to change language syntax
- Definir tokens con expresiones regulares
- Establecer precedencia y asociatividad de operadores
- Escribir reglas de producción con acciones semánticas (crear nodos del AST)
- Regenerar parser con `npm run compile-grammar` después de cada modificación

**Ejemplo de regla:**
```jison
statement
    : IMPRIMIR expression PUNTO_COMA
        { $$ = new Print($2, false); }
    | IMPRIMIR NL expression PUNTO_COMA
        { $$ = new Print($3, true); }
    ;
```

#### **environment.ts - Gestión de Símbolos**
- Ubicación: `Backend/src/interpreter/symbols/environment.ts`
- API crítica para declaración y búsqueda de símbolos
- Mantener consistencia en métodos:
  - `declareVariable(symbol: Symbol)`
  - `getVariable(id: string): Symbol | undefined`
  - `setVariable(id: string, value: any): void`
  - `declareFunction(id: string, func: FunctionDeclaration)`
  - `getFunction(id: string): FunctionDeclaration | undefined`
- Ámbitos anidados: búsqueda recursiva en entornos padres

#### **ast-visualizer.ts - Generación de Visualización del AST**
- Ubicación: `Backend/src/interpreter/utils/ast-visualizer.ts`
- Recorre el AST recursivamente y genera representación JSON
- Cada nodo incluye: tipo, valor (si aplica), y nodos hijos
- Usado para endpoint GET /api/ast

#### **interpreter.service.ts - Orquestación del Flujo de Interpretación**
- Ubicación: `Backend/src/interpreter/services/interpreter.service.ts`
- Coordina análisis léxico, sintáctico y semántico
- Ejecuta instrucciones del AST en el intérprete
- Captura salida del programa y errores
- Genera reportes de símbolos y AST

#### **Nodos del AST - Implementación de Semántica**
Cada clase de expresión/instrucción define su comportamiento:
- **Expresiones**: Método `evaluate(env)` retorna valor y tipo
- **Instrucciones**: Método `execute(env)` realiza acción (puede modificar entorno o flujo)

**Ejemplo - arithmetic-operation.ts:**
```typescript
export class ArithmeticOperation extends Expression {
    constructor(
        private left: Expression,
        private operator: string,
        private right: Expression
    ) { super(); }

    evaluate(env: Environment): any {
        const leftVal = this.left.evaluate(env);
        const rightVal = this.right.evaluate(env);
        
        switch (this.operator) {
            case '+': return leftVal + rightVal;
            case '-': return leftVal - rightVal;
            case '*': return leftVal * rightVal;
            case '/': return leftVal / rightVal;
            case '%': return leftVal % rightVal;
            case '^': return Math.pow(leftVal, rightVal);
            default: throw new Error(`Operador no soportado: ${this.operator}`);
        }
    }
}
```

### Frontend

#### **editor.js - Lógica del Editor y Comunicación con Backend**
- Ubicación: `Frontend/public/js/editor.js`
- **Función `executeCode()`**: Envía código al backend, muestra resultados
- **Funciones de reportes**: `showSymbolsReport()`, `showErrorsReport()`, `showASTReport()`
- **Gestión de archivos**: `newFile()`, `saveFile()`, `openFile()`
- **Configuración de CodeMirror**: Resaltado de sintaxis, numeración de líneas, autoindentación

**Ejemplo - executeCode():**
```javascript
async function executeCode() {
    const code = codeEditor.getValue();
    resetConsole();
    
    try {
        const response = await fetch(`${BACKEND_URL}/interpret`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
        });
        
        const data = await response.json();
        
        if (data.success) {
            addConsoleOutput(data.output || 'Ejecución completada sin salida.');
        } else {
            addConsoleOutput(`Error: ${data.error}`);
        }
    } catch (error) {
        addConsoleOutput(`Error de conexión: ${error.message}`);
    }
}
```

#### **styles.css - Estilos Visuales**
- Ubicación: `Frontend/public/css/styles.css`
- Define apariencia del sidebar, botones, editor, consola y modales
- Colores distintivos por botón para facilitar identificación
- Diseño responsive con media queries

**Estructura visual del sidebar:**
```css
header {
    position: fixed;
    left: 0;
    width: 220px;
    background: linear-gradient(180deg, #0b1020 0%, #24113a 45%, #5a0f63 100%);
    /* ... */
}

.toolbar button:nth-child(1) { /* Ejecutar */
    background: linear-gradient(90deg,#ffc371 0%,#ff7a7a 100%);
}
```

---

## Contrato de la API REST

### Endpoints Disponibles

#### **POST /api/interpret**
Interpreta y ejecuta código fuente SimpliCode.

**Entrada:**
```json
{
  "code": "string con código fuente"
}
```

**Salida:**
```json
{
  "success": true,
  "output": "string con salida del programa",
  "ast": { /* objeto JSON del AST */ },
  "errors": [
    {
      "type": "SEMANTICO",
      "message": "Variable 'x' no declarada",
      "line": 5,
      "column": 10
    }
  ]
}
```

#### **GET /api/symbols**
Retorna tabla de símbolos del entorno global.

**Salida:**
```json
{
  "success": true,
  "symbols": [
    {
      "id": "numero",
      "symbolType": "VARIABLE",
      "dataType": "ENTERO",
      "environment": "global",
      "value": 10,
      "line": 2,
      "column": 8
    }
  ]
}
```

#### **GET /api/errors**
Retorna lista de errores encontrados durante análisis y ejecución.

**Salida:**
```json
{
  "success": true,
  "errors": [
    {
      "type": "LEXICO",
      "message": "Caracter '@' no reconocido",
      "line": 3,
      "column": 15
    },
    {
      "type": "SINTACTICO",
      "message": "Se esperaba 'PUNTO_COMA'",
      "line": 5,
      "column": 20
    }
  ]
}
```

#### **GET /api/ast**
Retorna representación JSON del AST generado.

**Salida:**
```json
{
  "success": true,
  "ast": {
    "type": "Program",
    "body": [
      {
        "type": "Declaration",
        "dataType": "ENTERO",
        "id": "numero",
        "value": {
          "type": "Literal",
          "value": 10
        }
      }
    ]
  }
}
```

---

## Comandos y Pasos Comunes (Windows PowerShell)

### Backend

#### 1. Instalar dependencias
```powershell
cd Backend
npm install
```

#### 2. Compilar gramática Jison
```powershell
npm run compile-grammar
```
Este comando ejecuta:
```bash
jison src/interpreter/grammar/grammar.jison -o src/interpreter/grammar/grammar.js
```

**Nota:** Si hay conflictos shift/reduce en la gramática, Jison mostrará advertencias pero generará el parser igualmente. Revisa las advertencias y ajusta precedencias o reglas si es necesario.

#### 3. Compilar TypeScript a JavaScript
```powershell
npm run build
```
Este comando ejecuta:
1. `npm run compile-grammar`: Compila gramática
2. `tsc`: Transpila TypeScript a JavaScript en carpeta `dist/`

#### 4. Iniciar servidor backend (producción)
```powershell
npm start
```
El servidor iniciará en **http://localhost:3000**

#### 5. Modo desarrollo (ts-node, sin compilar)
```powershell
npm run dev
```
Ejecuta directamente archivos TypeScript sin transpilación previa.

### Frontend

#### 1. Instalar dependencias
```powershell
cd Frontend
npm install
```

#### 2. Iniciar servidor frontend
```powershell
npm start
```
El servidor estará disponible en **http://localhost:8080**

**Nota:** Si el puerto 8080 está en uso, ver sección de Solución de Problemas.

---

## Flujo de Desarrollo Típico

### 1. Cambiar Gramática del Lenguaje
```powershell
# Editar Backend/src/interpreter/grammar/grammar.jison
cd Backend
npm run compile-grammar    # Regenerar parser
npm run build              # Compilar TypeScript
npm start                  # Reiniciar servidor
```

### 2. Modificar Lógica del Intérprete
```powershell
# Editar archivos en Backend/src/interpreter/ast/
cd Backend
npm run build              # Compilar TypeScript
npm start                  # Reiniciar servidor
```

### 3. Cambiar Estilos o Lógica del Frontend
```powershell
# Editar archivos en Frontend/public/css/ o Frontend/public/js/
# No requiere reinicio; solo recargar navegador (F5)
```

### 4. Agregar Nuevo Endpoint REST
```powershell
# 1. Agregar ruta en src/routes/interpreter.routes.ts
# 2. Agregar método en src/controllers/interpreter.controller.ts
# 3. Agregar lógica en src/services/interpreter.service.ts
cd Backend
npm run build
npm start
```

---

## Puntos Críticos y Recomendaciones

### Sincronización del Parser
- **SIEMPRE** regenerar `grammar.js` después de modificar `grammar.jison`
- Verificar que no haya errores de sintaxis en la gramática antes de regenerar
- Probar con ejemplos simples antes de casos complejos
- Si hay conflictos shift/reduce, revisar precedencias y asociatividad

### API del Entorno
- Mantener consistencia en `environment.ts`:
  - No cambiar firmas de métodos públicos sin actualizar todas las referencias
  - Documentar cualquier modificación en el comportamiento de búsqueda de símbolos
- Al agregar nuevos tipos de símbolos (ej. constantes), actualizar:
  - Enum `SymbolType` en `symbol.ts`
  - Métodos de declaración/búsqueda en `environment.ts`
  - Reportes en `report-generator.ts`

### Sistema de Tipos
- `type.ts` define tipos primitivos: ENTERO, DOUBLE, CADENA, CARACTER, BOOLEANO, VOID
- Tipos compuestos: `ListType`, `ObjectType`
- Al agregar nuevos tipos:
  - Actualizar enum `Type` en `type.ts`
  - Implementar conversiones automáticas en operaciones (si aplica)
  - Actualizar función `typeof` en `native-functions.ts`

### Manejo de Errores
- Errores se acumulan en array compartido (accesible via servicio)
- No detienen ejecución (continúa procesando)
- Frontend muestra tabla de errores clasificados por tipo
- Al agregar nuevos tipos de error, actualizar enum `ErrorType` en `error.ts`

### Generación del AST
- Cada nodo del AST debe ser serializable a JSON
- Visualización recursiva en `ast-visualizer.ts`
- Frontend muestra JSON formateado en modal

---

## Debug y Pruebas

### Logs del Servidor
- Backend imprime en consola donde se ejecuta `npm start`
- Mensajes de inicio muestran puerto y rutas disponibles
- Errores de ejecución aparecen en terminal del backend

### Herramientas de Debug
- **Backend**: 
  - `console.log()` en archivos TypeScript
  - Debugger de VS Code con configuración `launch.json`
- **Frontend**:
  - Consola del navegador (F12 -> Console)
  - Network tab para ver peticiones HTTP

### Casos de Prueba Recomendados

#### 1. Tipos de Datos Primitivos
```javascript
entero a con valor 5;
decimal b con valor 3.14;
cadena c con valor "Hola";
caracter d con valor 'A';
booleano e con valor verdadero;

imprimir nl a;
imprimir nl b;
imprimir nl c;
imprimir nl d;
imprimir nl e;
```

#### 2. Operaciones Aritméticas
```javascript
entero x con valor 10;
entero y con valor 3;

imprimir nl "Suma: ";
imprimir x + y;
imprimir nl "Resta: ";
imprimir x - y;
imprimir nl "Multiplicación: ";
imprimir x * y;
imprimir nl "División: ";
imprimir x / y;
imprimir nl "Módulo: ";
imprimir x % y;
imprimir nl "Potencia: ";
imprimir x ^ 2;
```

#### 3. Funciones
```javascript
funcion entero suma(entero a, entero b) {
    retornar a + b;
}

entero resultado con valor ejecutar suma(5, 3);
imprimir nl "Resultado: ";
imprimir resultado;
```

#### 4. Estructuras de Control
```javascript
entero num con valor 10;

si (num > 5) {
    imprimir nl "Mayor que 5";
}

entero contador con valor 0;
mientras (contador < 3) {
    imprimir nl "Iteración: ";
    imprimir contador;
    contador++;
}
```

#### 5. Listas y Vectores
```javascript
lista<entero> numeros con valor lista [1, 2, 3, 4, 5];
imprimir nl "Lista: ";
imprimir numeros;

imprimir nl "Primer elemento: ";
imprimir numeros[0];

vector<cadena> nombres con valor vector de 3;
nombres[0] = "Juan";
nombres[1] = "María";
nombres[2] = "Pedro";

imprimir nl "Vector: ";
imprimir nombres;
```

#### 6. Objetos
```javascript
objeto Persona {
    atributos:
        cadena nombre,
        entero edad;
    
    metodos:
        saludar() {
            imprimir nl "Hola, soy ";
            imprimir este.nombre;
        }
}

Persona p1 con valor nuevo Persona("Carlos", 25);
p1.saludar();
imprimir nl "Edad: ";
imprimir p1.edad;
```

#### 7. Conversión de Tipos
```javascript
caracter letra con valor 'A';
entero codigo con valor letra;
imprimir nl "Código ASCII: ";
imprimir codigo;

entero num con valor 66;
caracter c con valor num;
imprimir nl "Caracter: ";
imprimir c;
```

---

## Visualización de Reportes

### Tabla de Símbolos
<!-- Imagen del modal de tabla de símbolos -->
![Modal mostrando tabla de símbolos con columnas ID, Tipo, Tipo de Dato, Entorno, Valor, Línea, Columna](imagenes/tabla_simbolos_modal.png)

Formato de tabla:
| ID | Tipo | Tipo de Dato | Entorno | Valor | Línea | Columna |
|----|------|--------------|---------|-------|-------|---------|
| numero | VARIABLE | ENTERO | global | 10 | 2 | 8 |
| pi | VARIABLE | DOUBLE | global | 3.1416 | 3 | 9 |
| suma | FUNCION | ENTERO | global | function | 5 | 15 |

### Reporte de Errores
<!-- Imagen del modal de reporte de errores -->
![Modal mostrando tabla de errores con columnas Tipo, Descripción, Línea, Columna](imagenes/reporte_errores_modal.png)

Formato de tabla:
| Tipo | Descripción | Línea | Columna |
|------|-------------|-------|---------|
| LEXICO | Caracter '@' no reconocido | 3 | 15 |
| SINTACTICO | Se esperaba 'PUNTO_COMA' | 5 | 20 |
| SEMANTICO | Variable 'x' no declarada | 8 | 10 |

### Visualización del AST
<!-- Imagen del modal del AST -->
![Modal mostrando representación JSON del AST](imagenes/ast_json_modal.png)

Ejemplo de estructura JSON:
```json
{
  "type": "Program",
  "body": [
    {
      "type": "Declaration",
      "dataType": "ENTERO",
      "id": "numero",
      "value": {
        "type": "Literal",
        "value": 10
      },
      "line": 2,
      "column": 8
    },
    {
      "type": "Print",
      "expression": {
        "type": "Identifier",
        "id": "numero"
      },
      "newLine": true,
      "line": 3,
      "column": 1
    }
  ]
}
```

---

## Características Implementadas

### Tipos de Datos
- Entero (ENTERO)
- Decimal/Double (DOUBLE)
- Cadena (CADENA)
- Caracter (CARACTER)
- Booleano (BOOLEANO)
- Lista genérica (lista<tipo>)
- Vector de tamaño fijo (vector<tipo>)
- Objeto definido por usuario (objeto)

### Operadores
- **Aritméticos**: +, -, *, /, %, ^
- **Relacionales**: ==, !=, <, >, <=, >=
- **Lógicos**: &&, ||, !
- **Incremento/Decremento**: ++, --

### Estructuras de Control
- Condicional: si
- Bucles: mientras, hacer mientras, para
- Selección múltiple: elegir (switch-case)
- Control de flujo: detener (break), continuar (continue)

### Funciones y Métodos
- Declaración de funciones con parámetros
- Retorno de valores
- Llamadas a funciones: ejecutar
- Métodos de objetos
- Recursión

### Estructuras de Datos
- Listas dinámicas con indexación
- Vectores de tamaño fijo
- Objetos con atributos y métodos
- Acceso a atributos y métodos con `.`

### Características Adicionales
- Comentarios (// y /* */)
- Conversión de tipos (casting automático y manual)
- Funciones nativas:
  - `toLower(cadena)`: Convierte a minúsculas
  - `toUpper(cadena)`: Convierte a mayúsculas
  - `length(cadena)`: Longitud de cadena
  - `truncate(decimal)`: Trunca parte decimal
  - `round(decimal)`: Redondea al entero más cercano
  - `typeof(expresion)`: Retorna tipo como cadena
- Tabla de símbolos con entornos anidados
- Reporte de errores detallado (léxico, sintáctico, semántico)
- Generación de AST en formato JSON
- Visualización de AST en modal
- Gestión de archivos (abrir/guardar)
- Editor con resaltado de sintaxis (CodeMirror)

---

## Mantenimiento Futuro

### Agregar Nueva Instrucción

1. **Crear clase en** `Backend/src/interpreter/ast/statements/`
   ```typescript
   export class NuevaInstruccion extends Statement {
       constructor(/* parámetros */) {
           super();
       }
       
       execute(env: Environment): void {
           // Implementar lógica de ejecución
       }
   }
   ```

2. **Agregar regla en** `grammar.jison`
   ```jison
   statement
       : /* reglas existentes */
       | NUEVA_PALABRA_CLAVE expression PUNTO_COMA
           { $$ = new NuevaInstruccion($2); }
       ;
   ```

3. **Definir token** en sección de lexer de `grammar.jison`
   ```jison
   "nueva_palabra_clave"   return 'NUEVA_PALABRA_CLAVE';
   ```

4. **Regenerar parser y compilar**
   ```powershell
   npm run compile-grammar
   npm run build
   npm start
   ```

### Agregar Nueva Expresión

1. **Crear clase en** `Backend/src/interpreter/ast/expressions/`
   ```typescript
   export class NuevaExpresion extends Expression {
       constructor(/* parámetros */) {
           super();
       }
       
       evaluate(env: Environment): any {
           // Implementar lógica de evaluación
           return valor;
       }
       
       getType(env: Environment): Type {
           // Retornar tipo de dato resultante
           return Type.ENTERO;
       }
   }
   ```

2. **Agregar regla en** `grammar.jison`
   ```jison
   expression
       : /* reglas existentes */
       | OPERADOR_UNARIO expression %prec UMINUS
           { $$ = new NuevaExpresion($2); }
       ;
   ```

3. **Actualizar precedencias** si es necesario
   ```jison
   %left 'OPERADOR_NUEVO'
   ```

4. **Regenerar parser y compilar**

### Modificar Sistema de Tipos

1. **Actualizar enum** en `Backend/src/interpreter/types/type.ts`
   ```typescript
   export enum Type {
       // tipos existentes
       NUEVO_TIPO = 'NUEVO_TIPO'
   }
   ```

2. **Implementar conversiones** en operaciones relevantes

3. **Actualizar función** `typeof` en `native-functions.ts`

4. **Actualizar reportes** en `report-generator.ts`

### Agregar Nuevo Endpoint REST

1. **Definir ruta** en `Backend/src/routes/interpreter.routes.ts`
   ```typescript
   router.get('/nuevo-endpoint', interpreterController.nuevoMetodo);
   ```

2. **Crear método** en `Backend/src/controllers/interpreter.controller.ts`
   ```typescript
   export class InterpreterController {
       nuevoMetodo = (req: Request, res: Response) => {
           try {
               // Lógica del controlador
               res.json({ success: true, data: resultado });
           } catch (error) {
               res.status(500).json({ success: false, error: error.message });
           }
       }
   }
   ```

3. **Implementar lógica** en `Backend/src/services/interpreter.service.ts`

4. **Consumir desde frontend** en `Frontend/public/js/editor.js`
   ```javascript
   async function llamarNuevoEndpoint() {
       const response = await fetch(`${BACKEND_URL}/nuevo-endpoint`);
       const data = await response.json();
       // Procesar respuesta
   }
   ```

### Modificar Estilos del Frontend

1. **Editar** `Frontend/public/css/styles.css`
2. **Recargar navegador** (F5) para ver cambios
3. **No requiere reinicio** del servidor frontend

### Actualizar Gramática BNF

1. **Editar** `Manuales/GramaticaBNF.md` con nuevas reglas
2. **Sincronizar con** `grammar.jison`
3. **Documentar cambios** en este manual técnico

---

## Solución de Problemas Comunes

### Error: "Cannot find module './grammar/grammar'"

**Causa:** El archivo `grammar.js` no fue generado o está en ubicación incorrecta.

**Solución:**
```powershell
cd Backend
npm run compile-grammar
npm run build
```

Verificar que existe: `Backend/src/interpreter/grammar/grammar.js`

### Conflicto Shift/Reduce en la Gramática

**Problema:** Jison reporta conflicto al compilar `grammar.jison`.

**Ejemplo de mensaje:**
```
Conflict in grammar: multiple actions possible when lookahead token is PUNTO_COMA in state 336
- reduce by rule: break_statement -> DETENER
- shift token (then go to state 350)
```

**Solución:**
Editar `Backend/src/interpreter/grammar/grammar.jison` y asegurar que la regla problemática incluya el token que causa conflicto:

```jison
break_statement
    : DETENER PUNTO_COMA
        { $$ = new BreakStatement(); }
    ;
```

O usar directivas de precedencia:
```jison
%nonassoc DETENER
```

### Error: "Port 3000 already in use"

**Solución:**
```powershell
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# O cambiar puerto en Backend/src/app.ts
const PORT = process.env.PORT || 3001;
```

Actualizar también `BACKEND_URL` en `Frontend/public/js/editor.js`:
```javascript
const BACKEND_URL = 'http://localhost:3001/api';
```

### Error: "EADDRINUSE: address already in use :::8080" (Frontend)

**Solución:**
```powershell
# Windows PowerShell
Get-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess | Stop-Process -Force

# O cambiar puerto en Frontend/server.js
const PORT = process.env.PORT || 8081;
```

### Frontend no Conecta con Backend

**Verificar:**
1. Backend está corriendo en `http://localhost:3000`
2. CORS configurado correctamente en `Backend/src/app.ts`:
   ```typescript
   app.use(cors({
       origin: 'http://localhost:8080'
   }));
   ```
3. URL correcta en `Frontend/public/js/editor.js`:
   ```javascript
   const BACKEND_URL = 'http://localhost:3000/api';
   ```
4. Consola del navegador (F12) para ver errores de red

### Errores de Compilación TypeScript

**Solución:**
```powershell
cd Backend
# Limpiar archivos compilados
Remove-Item -Recurse -Force dist

# Recompilar
npm run build
```

Si persisten errores, revisar:
- `Backend/tsconfig.json` configuración
- Importaciones en archivos TypeScript
- Tipos de datos en funciones

---

## Notas Adicionales

### CORS (Cross-Origin Resource Sharing)
- Backend configurado para aceptar peticiones desde `http://localhost:8080`
- Modificar en `Backend/src/app.ts` si cambia puerto del frontend:
  ```typescript
  app.use(cors({
      origin: 'http://localhost:NUEVO_PUERTO'
  }));
  ```

### Puerto del Backend
- Por defecto: **3000**
- Cambiar en `Backend/src/app.ts`:
  ```typescript
  const PORT = process.env.PORT || 3000;
  ```
- Actualizar también en `Frontend/public/js/editor.js`:
  ```javascript
  const BACKEND_URL = 'http://localhost:3000/api';
  ```

### Puerto del Frontend
- Por defecto: **8080**
- Cambiar en `Frontend/server.js`:
  ```javascript
  const PORT = process.env.PORT || 8080;
  ```

### CodeMirror
- Editor de código con resaltado de sintaxis
- Configurado en `Frontend/public/js/editor.js`
- Opciones:
  - `lineNumbers: true` - Numeración de líneas
  - `mode: 'javascript'` - Modo de resaltado (aproximado)
  - `theme: 'default'` - Tema visual
  - `indentWithTabs: true` - Indentación con tabs
  - `tabSize: 4` - Tamaño de tab

### Estructura de Directorios Compilados
- **Backend/dist/**: Contiene JavaScript transpilado de TypeScript
- **Frontend** no requiere compilación (HTML/CSS/JS directo)

---

## Comandos Útiles de Referencia

### Backend
```powershell
npm install                    # Instalar dependencias
npm run compile-grammar        # Compilar solo grammar.jison
npm run build                  # Compilar gramática + TypeScript
npm start                      # Iniciar servidor (producción)
npm run dev                    # Iniciar servidor (desarrollo con ts-node)
```

### Frontend
```powershell
npm install                    # Instalar dependencias
npm start                      # Iniciar servidor en puerto 8080
```

### Verificación de Procesos (Windows)
```powershell
# Ver procesos usando puerto específico
netstat -ano | findstr :3000

# Matar proceso por PID
taskkill /PID <PID> /F

# Ver procesos Node.js
Get-Process node
```

---

**Fin del Manual Técnico**