import { Instruction } from '../ast/Instruction';

export class DotGenerator {
  private nodeCounter: number = 0;
  private connections: string[] = [];
  private nodes: string[] = [];

  constructor() {
    this.reset();
  }

  public generate(instructions: Instruction[] | any): string {
    this.reset();
    const rootId = this.getNextId();
    this.nodes.push(`  ${rootId} [label="Program", shape=box];`);
    
    const instrArray = Array.isArray(instructions) ? instructions : [instructions];
    
    instrArray.forEach((instr: any) => {
      try {
        if (instr && typeof instr.toDot === 'function') {
          const childId = instr.toDot(this);
          if (childId) this.addEdge(rootId, childId);
        }
      } catch (e) {
        console.error('Error generating DOT:', e);
      }
    });
    
    return this.getDot();
  }

  reset(): void {
    this.nodeCounter = 0;
    this.connections = [];
    this.nodes = [];
  }

  getNextId(): string {
    return `n${this.nodeCounter++}`;
  }

  // ✅ MÉTODO CORRECTO: Crea nodo y retorna ID
  addNode(label: string, shape: string = 'box'): string {
    const nodeId = this.getNextId();
    const escapedLabel = this.escapeLabel(label);
    this.nodes.push(`  ${nodeId} [label="${escapedLabel}", shape=${shape}];`);
    return nodeId;
  }

  addEdge(from: string, to: string, label?: string): void {
    if (label) {
      const escapedLabel = this.escapeLabel(label);
      this.connections.push(`  ${from} -> ${to} [label="${escapedLabel}"];`);
    } else {
      this.connections.push(`  ${from} -> ${to};`);
    }
  }

  escapeLabel(label: string | undefined | null): string {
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

  getDot(): string {
    return `digraph AST {\n  node [fontname="Arial"];\n${this.nodes.join('\n')}\n${this.connections.join('\n')}\n}`;
  }

  clear(): void {
    this.reset();
  }
}