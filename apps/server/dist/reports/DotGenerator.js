"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DotGenerator = void 0;
class DotGenerator {
    constructor() {
        this.nodeCounter = 0;
        this.connections = [];
        this.nodes = [];
        this.reset();
    }
    generate(instructions) {
        this.reset();
        const rootId = this.getNextId();
        this.nodes.push(`  ${rootId} [label="Program", shape=box];`);
        const instrArray = Array.isArray(instructions) ? instructions : [instructions];
        instrArray.forEach((instr) => {
            try {
                if (instr && typeof instr.toDot === 'function') {
                    const childId = instr.toDot(this);
                    if (childId)
                        this.addEdge(rootId, childId);
                }
            }
            catch (e) {
                console.error('Error generating DOT:', e);
            }
        });
        return this.getDot();
    }
    reset() {
        this.nodeCounter = 0;
        this.connections = [];
        this.nodes = [];
    }
    getNextId() {
        return `n${this.nodeCounter++}`;
    }
    // ✅ MÉTODO CORRECTO: Crea nodo y retorna ID
    addNode(label, shape = 'box') {
        const nodeId = this.getNextId();
        const escapedLabel = this.escapeLabel(label);
        this.nodes.push(`  ${nodeId} [label="${escapedLabel}", shape=${shape}];`);
        return nodeId;
    }
    addEdge(from, to, label) {
        if (label) {
            const escapedLabel = this.escapeLabel(label);
            this.connections.push(`  ${from} -> ${to} [label="${escapedLabel}"];`);
        }
        else {
            this.connections.push(`  ${from} -> ${to};`);
        }
    }
    escapeLabel(label) {
        if (label === undefined || label === null) {
            return '';
        }
        return String(label)
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"')
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '')
            .replace(/\t/g, '\\t');
    }
    getDot() {
        return `digraph AST {\n  node [fontname="Arial"];\n${this.nodes.join('\n')}\n${this.connections.join('\n')}\n}`;
    }
    clear() {
        this.reset();
    }
}
exports.DotGenerator = DotGenerator;
