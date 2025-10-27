"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compileCode = void 0;
const Interpreter_1 = require("../interpreter/Interpreter");
const parser = require('../grammar/parser');
const compileCode = (req, res) => {
    try {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionó código',
                output: '',
                symbols: [],
                errors: [],
                ast: ''
            });
        }
        console.log('📝 Código recibido:', code.substring(0, 100) + '...');
        let ast;
        try {
            ast = parser.parse(code);
            console.log('✅ AST generado correctamente');
        }
        catch (error) {
            console.error('❌ Error en parser:', error);
            return res.json({
                success: false,
                output: '',
                symbols: [],
                errors: [{
                        type: 'Sintáctico',
                        description: error.message || 'Error de sintaxis',
                        line: error.location?.start?.line || 0,
                        column: error.location?.start?.column || 0
                    }],
                ast: ''
            });
        }
        const interpreter = new Interpreter_1.Interpreter();
        try {
            interpreter.run(ast);
            console.log('✅ Interpretación exitosa');
        }
        catch (error) {
            console.error('❌ Error en interpretación:', error);
        }
        const result = {
            success: true,
            output: interpreter.getOutput(),
            symbols: interpreter.getSymbolTable(),
            errors: interpreter.getErrors(),
            ast: interpreter.getAST()
        };
        console.log('📤 Enviando respuesta:', {
            output: result.output.substring(0, 50),
            symbolsCount: result.symbols.length,
            errorsCount: result.errors.length
        });
        return res.json(result);
    }
    catch (error) {
        console.error('💥 Error general:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            output: '',
            symbols: [],
            errors: [{
                    type: 'Servidor',
                    description: error.message,
                    line: 0,
                    column: 0
                }],
            ast: ''
        });
    }
};
exports.compileCode = compileCode;
