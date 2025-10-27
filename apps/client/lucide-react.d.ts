declare module 'lucide-react' {
  import { FC, SVGProps } from 'react';
  
  export interface IconProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    strokeWidth?: number | string;
    absoluteStrokeWidth?: boolean;
  }
  
  export type Icon = FC<IconProps>;
  
  export const Play: Icon;
  export const Trash2: Icon;
  export const FileCode: Icon;
  export const Download: Icon;
  export const Upload: Icon;
  export const Terminal: Icon;
  export const AlertCircle: Icon;
  export const Database: Icon;
  export const Network: Icon;
  export const Code2: Icon;
  export const Github: Icon;
  export const File: Icon;
  export const Plus: Icon;
}
