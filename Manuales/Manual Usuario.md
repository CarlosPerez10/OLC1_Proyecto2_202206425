# UNIVERSIDAD DE SAN CARLOS DE GUATEMALA 

## FACULTAD DE INGENIERÍA

### Lab ORGANIZACION DE LENGUAJES Y COMPILADORES 1

CATEDRÁTICO: ING. KEVIN ADIEL LAPOP APACAJA 
TUTOR ACADÉMICO: BRANDON ANDY JEFFERSON TEJAXÚN PINCHIYÁ 

---

> NOMBRE: [Carlos Javier Pérez Pocón]  
> CARNÉ: [202206425]   
> SECCIÓN: C

---
# Manual de Usuario - Interpete

## Introducción
Este proyecto implementa un intérprete integral creado en TypeScript y Jison que permite el análisis, la ejecución y la depuración de programas escritos en SimpliCode, un lenguaje personalizado. El sistema está compuesto por dos partes principales:

- **Backend** (Node.js + TypeScript + Express): Recibe el código fuente a través de una API REST en el puerto 3000, lo analiza con Jison generando un Árbol Sintáctico Abstracto (AST), realiza análisis semántico validando tipos y alcances, mantiene tablas de símbolos por ámbito para variables, funciones y objetos, interpreta el AST ejecutando instrucciones que manejan:
  - Tipos primitivos (entero, decimal, cadena, caracter, booleano)
  - Tipos compuestos (listas, vectores, objetos)
  - Operaciones aritméticas, relacionales y lógicas
  - Estructuras de control (si, mientras, hacer mientras, para, elegir)
  - Funciones con parámetros y retorno
  - Métodos de objetos
  - Conversión de tipos (casting)
  - Operadores de incremento/decremento
  - Funciones nativas (toLower, toUpper, length, etc.)
  - Manejo de break/continue
  
  Retornando la salida del programa, tabla de símbolos, AST en formato JSON y reportes detallados de errores con línea y columna.

- **Frontend** (HTML + CSS + JavaScript + CodeMirror): Proporciona:
  - Editor de código con resaltado de sintaxis
  - Consola de salida
  - Botones para Ejecutar, Nuevo, Guardar y Abrir archivos
  - Menú de Reportes (Tabla de Símbolos, Errores, AST)
  - Interfaz responsiva con sidebar lateral
  - Visualización de reportes en modales dentro de la misma página

---

## Requisitos del Sistema

### Software Requerido
- Node.js (recomendado LTS: 18.x) y npm (incluido con Node)
- TypeScript 5.9.3 (gestionado por el proyecto)
- Jison 0.4.18 (gestionado por el proyecto)
- Navegador Web Moderno (Recomendado: Google Chrome, Microsoft Edge, Firefox)

### Sistema Operativo
- Compatible con Windows 10 o superior
- Compatible con macOS y Linux

### Recursos Mínimos
- Memoria RAM: Mínimo 4GB
- Procesador: Intel Core i3 o equivalente
- Espacio en disco: Al menos 500 MB libres
- Conexión a Internet: Requerida para instalación de dependencias

---

## Instalación

### 1. Descargar el Proyecto
Descarga el proyecto completo desde el repositorio o fuente proporcionada.

### 2. Instalar Dependencias del Backend
Abre una terminal/consola y ejecuta:
```bash
cd Backend
npm install
```

### 3. Instalar Dependencias del Frontend
En otra terminal/consola, ejecuta:
```bash
cd Frontend
npm install
```

### 4. Compilar la Gramática y el Backend
Para compilar la gramática Jison y TypeScript:
```bash
cd Backend
npm run build
```

Este comando ejecuta:
1. `npm run compile-grammar`: Compila `grammar.jison` a `grammar.js`
2. `tsc`: Compila TypeScript a JavaScript en la carpeta `dist/`

**Nota:** Si encuentras un conflicto shift/reduce en la gramática relacionado con `DETENER`, verifica que la regla `break_statement` en `grammar.jison` incluya el `PUNTO_COMA`.

---

## Iniciar el Sistema

### 1. Iniciar el Servidor Backend
En una terminal, ejecuta:
```bash
cd Backend
npm start
```

El servidor iniciará en **http://localhost:3000**

**Nota:** Puedes usar `npm run dev` para modo desarrollo con ts-node.

### 2. Iniciar el Frontend
En otra terminal, ejecuta:
```bash
cd Frontend
npm start
```

El servidor frontend estará disponible en **http://localhost:8080**

**Importante:** Si el puerto 8080 ya está en uso, verás el error `EADDRINUSE`. Para solucionarlo:
- Opción A: Detén el proceso que usa el puerto 8080
- Opción B: Cambia el puerto en `Frontend/server.js` (línea ~22) a otro valor como 8081

### 3. Acceder a la Aplicación
Abre tu navegador y visita **http://localhost:8080**

---

## Uso del Programa

### Interfaz Principal

<!-- Imagen de la interfaz principal con sidebar lateral izquierdo -->
![Interfaz Principal - Vista completa mostrando sidebar izquierdo con botones (Ejecutar, Nuevo, Guardar, Abrir, Reportes), editor central y consola derecha](imagenes/interfaz_principal.png)

La interfaz se divide en las siguientes secciones:

1. **Sidebar Izquierdo (Menú de Navegación)**
   - **Título**: "Interpete" en la parte superior
   - **Botón Ejecutar**: Compila y ejecuta el código del editor
   - **Botón Nuevo**: Limpia el editor y crea un archivo nuevo
   - **Botón Guardar**: Descarga el código actual como archivo `.txt`
   - **Botón Abrir**: Permite cargar un archivo de código existente
   - **Botón Reportes**: Despliega menú con opciones:
     - Tabla de Símbolos
     - Errores
     - AST

2. **Panel de Entrada (Editor de Código)**
   - Área de texto con resaltado de sintaxis (CodeMirror)
   - Numeración de líneas
   - Ubicado en el centro-izquierda de la pantalla
   - Al inicio carga sin código predeterminado (editor vacío)

3. **Panel de Salida (Consola)**
   - Muestra los resultados de la ejecución
   - Mensajes de bienvenida inicial
   - Ubicado en el lado derecho de la pantalla
   - Fondo oscuro con texto verde claro

4. **Modales de Reportes**
   - Aparecen superpuestos en la misma página
   - Incluyen botón de cierre (X)
   - Contenido dinámico según el reporte seleccionado

---

## Funcionalidades Principales

### 1. Escribir Código

<!-- Imagen del editor con código de ejemplo -->
![Editor de Código - Mostrando código SimpliCode con resaltado de sintaxis](imagenes/editor_codigo.png)

En el panel de entrada, escribe tu código siguiendo la sintaxis de SimpliCode. Ejemplo:

```javascript
// Declaración de variables
entero numero con valor 10;
decimal pi con valor 3.1416;
cadena mensaje con valor "Hola Mundo desde Interpete";
booleano activo con valor verdadero;

// Salida
imprimir nl mensaje;
imprimir nl "El valor es: ";
imprimir numero;
```

### 2. Ejecutar Código

<!-- Imagen del botón Ejecutar resaltado -->
![Botón Ejecutar - Ubicado en el sidebar con color naranja degradado](imagenes/boton_ejecutar.png)

- Haz clic en el botón **"Ejecutar"** en el sidebar izquierdo
- El backend procesará el código y realizará:
  1. Análisis léxico (tokenización)
  2. Análisis sintáctico (generación de AST)
  3. Análisis semántico (validación de tipos y símbolos)
  4. Interpretación y ejecución
- Los resultados aparecerán en la **Consola de Salida**

Ejemplo de salida:
```
> SimpliCode - Editor inicializado
> Presione el boton "Ejecutar" para correr el codigo
Hola Mundo desde Interpete
El valor es: 10
```

### 3. Crear Nuevo Archivo

<!-- Imagen del botón Nuevo -->
![Botón Nuevo - Color cyan/turquesa en el sidebar](imagenes/boton_nuevo.png)

- Haz clic en el botón **"Nuevo"**
- Se limpiará el contenido del editor de código
- Se limpiará la consola de salida
- El editor quedará listo para escribir código nuevo

### 4. Guardar Código

<!-- Imagen del botón Guardar -->
![Botón Guardar - Color verde en el sidebar](imagenes/boton_guardar.png)

- Haz clic en el botón **"Guardar"**
- Se descargará un archivo `codigo.txt` con el contenido actual del editor
- El archivo se guardará en la carpeta de Descargas de tu navegador

### 5. Abrir Archivo

<!-- Imagen del botón Abrir y selector de archivos -->
![Botón Abrir - Color azul en el sidebar](imagenes/boton_abrir.png)

- Haz clic en el botón **"Abrir"**
- Se abrirá un diálogo de selección de archivos
- Selecciona un archivo `.txt` con código SimpliCode
- El contenido se cargará automáticamente en el editor

---

## Reportes

### 1. Tabla de Símbolos

<!-- Imagen del modal de Tabla de Símbolos -->
![Modal Tabla de Símbolos - Mostrando tabla con columnas ID, Tipo, Tipo de Dato, Entorno, Valor, Línea, Columna](imagenes/tabla_simbolos.png)

- Haz clic en el botón **"Reportes"** en el sidebar
- Selecciona **"Tabla de Símbolos"**
- Se abrirá un modal en la misma página con una tabla que contiene:
  - **ID**: Nombre del símbolo (variable, función, parámetro)
  - **Tipo**: VARIABLE, FUNCION, PARAMETRO
  - **Tipo de Dato**: ENTERO, DOUBLE, CADENA, CARACTER, BOOLEANO, LISTA, VECTOR, OBJETO
  - **Entorno**: Ámbito (global, función, bloque)
  - **Valor**: Contenido actual o "function" para funciones
  - **Línea**: Línea de declaración
  - **Columna**: Columna de declaración

Ejemplo de tabla:
| ID | Tipo | Tipo de Dato | Entorno | Valor | Línea | Columna |
|----|------|--------------|---------|-------|-------|---------|
| numero | VARIABLE | ENTERO | global | 10 | 2 | 8 |
| pi | VARIABLE | DOUBLE | global | 3.1416 | 3 | 9 |
| mensaje | VARIABLE | CADENA | global | "Hola Mundo" | 4 | 8 |
| suma | FUNCION | ENTERO | global | function | 6 | 15 |

### 2. Reporte de Errores

<!-- Imagen del modal de Errores -->
![Modal Errores - Tabla con columnas Tipo, Descripción, Línea, Columna](imagenes/reporte_errores.png)

- Haz clic en **"Reportes"** > **"Errores"**
- Se abrirá un modal con una tabla de errores que incluye:
  - **Tipo**: LÉXICO, SINTÁCTICO o SEMÁNTICO
  - **Descripción**: Detalle del error
  - **Línea**: Número de línea donde ocurrió
  - **Columna**: Posición en la línea

Ejemplo:
| Tipo | Descripción | Línea | Columna |
|------|-------------|-------|---------|
| SEMÁNTICO | Variable 'x' no ha sido declarada | 5 | 10 |
| SINTÁCTICO | Se esperaba 'PUNTO_COMA' después de la declaración | 8 | 15 |
| LÉXICO | Caracter '@' no reconocido | 12 | 20 |

### 3. Visualizar Árbol AST

<!-- Imagen del modal AST con visualización del árbol -->
![Modal AST - Representación gráfica del Abstract Syntax Tree](imagenes/modal_ast.png)

- Primero ejecuta el código con el botón **"Ejecutar"**
- Luego haz clic en **"Reportes"** > **"AST"**
- Se abrirá un modal mostrando:
  - Representación visual del AST (si el backend genera HTML/imagen)
  - O el JSON estructurado del AST

El AST representa la estructura sintáctica del código:
- Cada nodo muestra el tipo de instrucción (declaración, asignación, expresión)
- Los nodos hijos representan sub-expresiones y operandos
- Las conexiones muestran la jerarquía del árbol

**Formato del AST interno:**
```
Código fuente → Tokens → Parser Jison → Objetos TypeScript (clases AST) → Array de nodos = AST
```

---

## Ejemplos de Uso

### Ejemplo 1: Declaración de Variables y Operaciones Aritméticas

Código:
```javascript
entero a con valor 5;
entero b con valor 3;
entero suma con valor a + b;
entero resta con valor a - b;
entero multiplicacion con valor a * b;
decimal division con valor a / b;
entero modulo con valor a % b;
entero potencia con valor a ^ 2;

imprimir nl "=== Operaciones Aritméticas ===";
imprimir nl "Suma: ";
imprimir suma;
imprimir nl "Resta: ";
imprimir resta;
imprimir nl "Multiplicación: ";
imprimir multiplicacion;
imprimir nl "División: ";
imprimir division;
imprimir nl "Módulo: ";
imprimir modulo;
imprimir nl "Potencia (5^2): ";
imprimir potencia;
```

Salida esperada:
```
=== Operaciones Aritméticas ===
Suma: 8
Resta: 2
Multiplicación: 15
División: 1.6666666666666667
Módulo: 2
Potencia (5^2): 25
```

### Ejemplo 2: Estructuras de Control

Código:
```javascript
entero edad con valor 18;

// Condicional si
si (edad >= 18) {
    imprimir nl "Eres mayor de edad";
}

// Mientras
entero contador con valor 0;
mientras (contador < 3) {
    imprimir nl "Iteración: ";
    imprimir contador;
    contador++;
}

// Para
para (entero i con valor 0; i < 5; i++) {
    imprimir nl "For loop: ";
    imprimir i;
}

// Elegir (switch)
entero opcion con valor 2;
elegir (opcion) {
    caso 1 flecha
        imprimir nl "Opción 1";
        detener;
    caso 2 flecha
        imprimir nl "Opción 2";
        detener;
    defecto flecha
        imprimir nl "Opción por defecto";
        detener;
}
```

Salida esperada:
```
Eres mayor de edad
Iteración: 0
Iteración: 1
Iteración: 2
For loop: 0
For loop: 1
For loop: 2
For loop: 3
For loop: 4
Opción 2
```

### Ejemplo 3: Funciones

Código:
```javascript
// Declaración de función
funcion entero suma(entero a, entero b) {
    retornar a + b;
}

funcion decimal promedio(entero x, entero y) {
    retornar (x + y) / 2;
}

// Llamadas a funciones
entero resultado con valor ejecutar suma(10, 5);
imprimir nl "Suma: ";
imprimir resultado;

decimal prom con valor ejecutar promedio(8, 10);
imprimir nl "Promedio: ";
imprimir prom;
```

Salida esperada:
```
Suma: 15
Promedio: 9.0
```

### Ejemplo 4: Listas y Vectores

Código:
```javascript
// Lista dinámica
lista<entero> numeros con valor lista [1, 2, 3, 4, 5];
imprimir nl "Lista completa: ";
imprimir numeros;

imprimir nl "Primer elemento: ";
imprimir numeros[0];

numeros[2] = 10;
imprimir nl "Lista modificada: ";
imprimir numeros;

// Vector de tamaño fijo
vector<cadena> nombres con valor vector de 3;
nombres[0] = "Juan";
nombres[1] = "María";
nombres[2] = "Pedro";

imprimir nl "Vector de nombres: ";
imprimir nombres;
```

Salida esperada:
```
Lista completa: [1, 2, 3, 4, 5]
Primer elemento: 1
Lista modificada: [1, 2, 10, 4, 5]
Vector de nombres: ["Juan", "María", "Pedro"]
```

### Ejemplo 5: Objetos

Código:
```javascript
// Declaración de objeto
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

// Instancia de objeto
Persona p1 con valor nuevo Persona("Carlos", 25);
p1.saludar();

imprimir nl "Edad: ";
imprimir p1.edad;
```

Salida esperada:
```
Hola, soy Carlos
Edad: 25
```

### Ejemplo 6: Funciones Nativas

Código:
```javascript
cadena texto con valor "Hola Mundo";

// toLower
cadena minusculas con valor toLower(texto);
imprimir nl "Minúsculas: ";
imprimir minusculas;

// toUpper
cadena mayusculas con valor toUpper(texto);
imprimir nl "Mayúsculas: ";
imprimir mayusculas;

// length
entero longitud con valor length(texto);
imprimir nl "Longitud: ";
imprimir longitud;
```

Salida esperada:
```
Minúsculas: hola mundo
Mayúsculas: HOLA MUNDO
Longitud: 10
```

### Ejemplo 7: Conversión de Tipos (Casting)

Código:
```javascript
// Caracter a Entero (código ASCII)
caracter letra con valor 'A';
entero codigo con valor letra;
imprimir nl "Código ASCII de 'A': ";
imprimir codigo;

// Entero a Caracter
entero num con valor 66;
caracter c con valor num;
imprimir nl "Caracter del código 66: ";
imprimir c;

// Entero a Decimal
entero x con valor 10;
decimal y con valor x;
imprimir nl "Decimal: ";
imprimir y;
```

Salida esperada:
```
Código ASCII de 'A': 65
Caracter del código 66: B
Decimal: 10.0
```

### Ejemplo 8: Incremento y Decremento

Código:
```javascript
entero contador con valor 5;

imprimir nl "Valor inicial: ";
imprimir contador;

contador++;
imprimir nl "Después de ++: ";
imprimir contador;

contador--;
imprimir nl "Después de --: ";
imprimir contador;
```

Salida esperada:
```
Valor inicial: 5
Después de ++: 6
Después de --: 5
```

---

## Flujo de Trabajo Típico

### 1. Desarrollo de Código
1. Abrir el navegador en http://localhost:8080
2. Escribir código en el editor central
3. Hacer clic en **"Ejecutar"** en el sidebar
4. Revisar la salida en la consola derecha

### 2. Depuración
1. Si hay errores, hacer clic en **"Reportes"** > **"Errores"**
2. Identificar línea y columna del error en el modal
3. Corregir el código según la descripción del error
4. Volver a ejecutar

### 3. Análisis de Variables
1. Ejecutar el código
2. Ir a **"Reportes"** > **"Tabla de Símbolos"**
3. Verificar valores, tipos y entornos de las variables definidas
4. Revisar funciones y parámetros registrados

### 4. Visualización del AST
1. Ejecutar el código correctamente (sin errores)
2. Hacer clic en **"Reportes"** > **"AST"**
3. Se abrirá el modal con la representación del árbol sintáctico
4. Analizar la estructura del AST para entender cómo se interpreta el código

### 5. Guardar y Cargar Archivos
1. Escribir código en el editor
2. Hacer clic en **"Guardar"** para descargar el archivo
3. Para recuperar, hacer clic en **"Abrir"** y seleccionar el archivo guardado
4. El código se cargará automáticamente en el editor

---

## Sintaxis del Lenguaje SimpliCode

### Tipos de Datos Primitivos
- `entero`: Números enteros (5, -10, 42)
- `decimal`: Números con punto decimal (3.14, -2.5)
- `cadena`: Texto entre comillas ("Hola", "Mundo")
- `caracter`: Un solo carácter entre comillas simples ('A', 'z')
- `booleano`: Valores `verdadero` o `falso`

### Tipos de Datos Compuestos
- `lista<tipo>`: Lista dinámica de elementos del tipo especificado
- `vector<tipo>`: Arreglo de tamaño fijo
- `objeto`: Tipo definido por el usuario con atributos y métodos

### Declaración de Variables

```javascript
tipo identificador con valor expresion;
```

Ejemplos:
```javascript
entero edad con valor 25;
decimal altura con valor 1.75;
cadena nombre con valor "Juan";
caracter inicial con valor 'J';
booleano activo con valor verdadero;
```

### Declaración de Listas

```javascript
lista<tipo> identificador con valor lista [elem1, elem2, ...];
```

Ejemplo:
```javascript
lista<entero> numeros con valor lista [1, 2, 3, 4, 5];
```

### Declaración de Vectores

```javascript
vector<tipo> identificador con valor vector de tamaño;
```

Ejemplo:
```javascript
vector<cadena> nombres con valor vector de 10;
```

### Declaración de Objetos

```javascript
objeto NombreObjeto {
    atributos:
        tipo attr1,
        tipo attr2;
    
    metodos:
        nombreMetodo(parametros) {
            // cuerpo
        }
}
```

Instancia:
```javascript
NombreObjeto instancia con valor nuevo NombreObjeto(valores);
```

### Operadores Aritméticos
- `+` Suma
- `-` Resta
- `*` Multiplicación
- `/` División
- `%` Módulo
- `^` Potencia

### Operadores Relacionales
- `==` Igual a
- `!=` Diferente de
- `<` Menor que
- `>` Mayor que
- `<=` Menor o igual
- `>=` Mayor o igual

### Operadores Lógicos
- `&&` AND lógico
- `||` OR lógico
- `!` NOT lógico

### Estructuras de Control

**Condicional:**
```javascript
si (condicion) {
    // instrucciones
}
```

**Mientras:**
```javascript
mientras (condicion) {
    // instrucciones
}
```

**Hacer Mientras:**
```javascript
hacer {
    // instrucciones
} mientras (condicion);
```

**Para:**
```javascript
para (inicializacion; condicion; incremento) {
    // instrucciones
}
```

**Elegir (Switch):**
```javascript
elegir (expresion) {
    caso valor1 flecha
        // instrucciones
        detener;
    caso valor2 flecha
        // instrucciones
        detener;
    defecto flecha
        // instrucciones
        detener;
}
```

### Funciones

**Declaración:**
```javascript
funcion tipo_retorno nombre(parametros) {
    // instrucciones
    retornar valor;
}
```

**Llamada:**
```javascript
variable con valor ejecutar nombre(argumentos);
```

### Impresión

```javascript
imprimir expresion;        // Sin salto de línea
imprimir nl expresion;     // Con salto de línea
```

### Incremento y Decremento

```javascript
identificador++;
identificador--;
```

### Control de Flujo

```javascript
detener;      // break
continuar;    // continue
retornar expresion;  // return
```

### Comentarios

```javascript
// Comentario de línea

/* Comentario
   de múltiples
   líneas */
```

### Funciones Nativas

- `toLower(cadena)`: Convierte a minúsculas
- `toUpper(cadena)`: Convierte a mayúsculas
- `length(cadena)`: Retorna longitud de cadena
- `truncate(decimal)`: Trunca parte decimal
- `round(decimal)`: Redondea al entero más cercano
- `typeof(expresion)`: Retorna tipo de dato como cadena

---

## Solución de Problemas

### El Backend no Inicia

**Problema:** Error al ejecutar `npm start` en Backend

**Soluciones:**
1. Verificar que Node.js esté instalado: `node --version`
2. Instalar dependencias: `npm install`
3. Compilar gramática y TypeScript: `npm run build`
4. Verificar que el puerto 3000 esté libre:
   ```bash
   # Windows
   netstat -ano | findstr :3000
   
   # Linux/Mac
   lsof -i :3000
   ```
5. Si hay conflicto en la gramática Jison, revisar el archivo `grammar.jison`

### El Frontend no Inicia

**Problema:** Error `EADDRINUSE: address already in use :::8080`

**Soluciones:**
1. Detener el proceso que usa el puerto 8080:
   ```powershell
   # Windows PowerShell
   Get-Process -Id (Get-NetTCPConnection -LocalPort 8080).OwningProcess | Stop-Process -Force
   ```
2. O cambiar el puerto en `Frontend/server.js`:
   ```javascript
   const PORT = process.env.PORT || 8081;
   ```

### El Frontend no Conecta con el Backend

**Problema:** No se puede comunicar con el backend

**Soluciones:**
1. Verificar que el backend esté corriendo en http://localhost:3000
2. Revisar la consola del navegador (F12) para ver errores de red
3. Verificar que `Frontend/public/js/editor.js` tenga la URL correcta:
   ```javascript
   const BACKEND_URL = 'http://localhost:3000/api';
   ```
4. Verificar CORS en `Backend/src/app.ts`

### Error "Cannot find module './grammar/grammar'"

**Problema:** El backend no encuentra el archivo grammar.js compilado

**Soluciones:**
1. Compilar la gramática manualmente:
   ```bash
   cd Backend
   npm run compile-grammar
   ```
2. Verificar que existe `Backend/src/interpreter/grammar/grammar.js`
3. Volver a compilar todo el proyecto: `npm run build`
4. Si persiste, revisar conflictos en `grammar.jison` (shift/reduce en break_statement)

### Conflicto Shift/Reduce en la Gramática

**Problema:** Jison reporta conflicto al compilar `grammar.jison`

**Solución:**
Editar `Backend/src/interpreter/grammar/grammar.jison` y asegurar que la regla `break_statement` incluya el `PUNTO_COMA`:
```jison
break_statement
    : DETENER PUNTO_COMA
        { $$ = new BreakStatement(); }
    ;
```

### No se Generan los Reportes

**Problema:** Al hacer clic en "Reportes" no pasa nada

**Soluciones:**
1. Primero ejecutar el código con "Ejecutar"
2. Abrir la consola del navegador (F12) y revisar errores JavaScript
3. Verificar que el modal tenga el ID correcto en `Frontend/public/index.html`:
   ```html
   <div id="report-modal" class="modal">
   ```
4. Verificar que `editor.js` tenga los event listeners correctamente asignados

### Errores de Compilación en el Código SimpliCode

**Problema:** El código no compila correctamente

**Soluciones:**
1. Revisar la sintaxis del lenguaje en este manual
2. Consultar la pestaña **"Reportes"** > **"Errores"** para detalles
3. Verificar que todas las variables estén declaradas antes de usarse
4. Asegurar que los tipos de datos coincidan en operaciones
5. Verificar que las declaraciones terminen con punto y coma (`;`)
6. Revisar que los bloques `{ }` estén correctamente cerrados

---

## Tipos de Errores

### Errores Léxicos
Ocurren cuando el analizador léxico no reconoce un token.

**Ejemplo:**
```javascript
entero numero con valor 10@;  // '@' no es válido
```

**Error reportado:**
```
LÉXICO: Caracter '@' no reconocido | Línea: 1 | Columna: 24
```

### Errores Sintácticos
Ocurren cuando la estructura del código no sigue la gramática definida.

**Ejemplos:**
```javascript
entero numero con valor 10  // Falta ';'
si (x > 5  // Falta ')'
    imprimir "hola";
}  // Falta '{'
```

**Error reportado:**
```
SINTÁCTICO: Se esperaba 'PUNTO_COMA' | Línea: 1 | Columna: 26
```

### Errores Semánticos
Ocurren durante la ejecución por problemas de tipos, variables no declaradas, o incompatibilidades.

**Ejemplos:**
```javascript
entero x con valor y;      // 'y' no declarada
cadena texto con valor 5 + "hola";  // Tipos incompatibles
entero z con valor verdadero;  // Asignación incorrecta
```

**Error reportado:**
```
SEMÁNTICO: Variable 'y' no ha sido declarada | Línea: 1 | Columna: 20
```

---

## Características Implementadas

### ✅ Tipos de Datos
- Entero
- Decimal (Double)
- Cadena
- Caracter
- Booleano
- Lista (genérica)
- Vector (arreglo fijo)
- Objeto (definido por usuario)

### ✅ Operadores
- Aritméticos: `+`, `-`, `*`, `/`, `%`, `^`
- Relacionales: `==`, `!=`, `<`, `>`, `<=`, `>=`
- Lógicos: `&&`, `||`, `!`
- Incremento/Decremento: `++`, `--`

### ✅ Estructuras de Control
- Condicional: `si`
- Bucles: `mientras`, `hacer mientras`, `para`
- Selección múltiple: `elegir` (switch-case)
- Control de flujo: `detener` (break), `continuar` (continue)

### ✅ Funciones y Métodos
- Declaración de funciones con parámetros
- Retorno de valores
- Llamadas a funciones: `ejecutar`
- Métodos de objetos
- Recursión

### ✅ Estructuras de Datos
- Listas dinámicas con indexación
- Vectores de tamaño fijo
- Objetos con atributos y métodos
- Acceso a atributos y métodos: `.`

### ✅ Características Adicionales
- Comentarios (`//` y `/* */`)
- Conversión de tipos (casting automático y manual)
- Funciones nativas (toLower, toUpper, length, truncate, round, typeof)
- Tabla de símbolos con entornos anidados
- Reporte de errores detallado (léxico, sintáctico, semántico)
- Generación de AST en formato JSON
- Visualización de AST
- Gestión de archivos (abrir/guardar)

---

## Comandos Útiles

### Backend
```bash
npm install                # Instalar dependencias
npm run compile-grammar    # Compilar solo grammar.jison
npm run build              # Compilar gramática + TypeScript
npm start                  # Iniciar servidor (producción)
npm run dev                # Iniciar servidor (desarrollo con ts-node)
```

### Frontend
```bash
npm install          # Instalar dependencias
npm start            # Iniciar servidor en puerto 8080
```

---

## Consejos y Mejores Prácticas

### 1. Nombres de Variables
- Usa nombres descriptivos: `edad`, `salario`, `nombreCompleto`
- Evita nombres de una letra excepto en bucles: `i`, `j`, `k`
- Usa convención camelCase o snake_case consistentemente

### 2. Indentación y Formato
- Mantén una indentación consistente (2 o 4 espacios)
- Usa bloques `{}` incluso para instrucciones simples
- Separa bloques lógicos con líneas en blanco

### 3. Comentarios
- Comenta código complejo o lógica no obvia
- Explica el propósito de funciones y objetos
- No comentes código obvio

### 4. Depuración
- Usa `imprimir nl` para ver valores intermedios
- Revisa la **Tabla de Símbolos** para verificar estados de variables
- Analiza el **AST** para entender cómo se interpreta tu código
- Usa el **Reporte de Errores** para localizar problemas

### 5. Tipos de Datos
- Declara el tipo correcto desde el inicio
- Ten cuidado con divisiones entre enteros (usa `decimal` para resultados decimales)
- Usa casting explícito cuando sea necesario

### 6. Funciones y Métodos
- Mantén funciones pequeñas y con un propósito claro
- Usa parámetros en lugar de variables globales cuando sea posible
- Documenta funciones complejas

### 7. Estructuras de Datos
- Prefiere listas para colecciones dinámicas
- Usa vectores cuando el tamaño es conocido y fijo
- Organiza código relacionado en objetos

---

## Soporte y Documentación Adicional

### Documentos Relacionados
- **GramaticaBNF.md**: Especificación completa de la gramática del lenguaje en notación BNF
- **Manual Tecnico.md**: Documentación técnica para desarrolladores, arquitectura del sistema y mantenimiento

### Estructura del Proyecto Backend
- `src/interpreter/grammar/`: Definición de gramática Jison
- `src/interpreter/ast/`: Clases del Árbol Sintáctico Abstracto
- `src/interpreter/symbols/`: Tabla de símbolos y entornos
- `src/interpreter/error/`: Manejo de errores
- `src/controllers/`: Controladores de API REST
- `src/services/`: Lógica de negocio del intérprete
- `src/utils/`: Generadores de reportes y visualización de AST

### Estructura del Proyecto Frontend
- `public/index.html`: Interfaz HTML principal
- `public/css/styles.css`: Estilos personalizados (sidebar, modales, tablas)
- `public/js/editor.js`: Lógica del editor, ejecución y reportes
- `server.js`: Servidor Express para servir archivos estáticos

### Recursos en Línea
- [Node.js Documentation](https://nodejs.org/docs): Documentación oficial de Node.js
- [TypeScript Documentation](https://www.typescriptlang.org/docs): Documentación oficial de TypeScript
- [Jison Documentation](https://gerhobbelt.github.io/jison/docs/): Generador de parsers para JavaScript
- [CodeMirror Documentation](https://codemirror.net/): Editor de código en el navegador
- [Express.js Guide](https://expressjs.com/): Framework web para Node.js

---

## Glosario

- **AST (Abstract Syntax Tree)**: Árbol Sintáctico Abstracto, representación jerárquica del código fuente
- **Backend**: Servidor que procesa el código, ejecuta el intérprete y expone API REST
- **Frontend**: Interfaz web de usuario para interactuar con el sistema
- **Jison**: Generador de parsers para JavaScript/TypeScript basado en gramáticas BNF
- **Parser**: Analizador sintáctico que convierte tokens en AST
- **Símbolo**: Variable, función, parámetro u objeto almacenado en la tabla de símbolos
- **Token**: Unidad léxica mínima (palabra clave, operador, identificador, literal)
- **Entorno**: Ámbito o contexto donde se declaran símbolos (global, función, bloque)
- **Casting**: Conversión de un tipo de dato a otro
- **Semántica**: Significado y validación de tipos en el código
- **CodeMirror**: Biblioteca JavaScript para crear editores de código con resaltado de sintaxis
- **REST API**: Interfaz de programación de aplicaciones que usa HTTP para comunicación
- **Modal**: Ventana emergente superpuesta sobre la interfaz principal

---

**Fin del Manual de Usuario**