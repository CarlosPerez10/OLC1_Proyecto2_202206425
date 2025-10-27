export const formatTime = (ms: number): string => {
  if (ms < 1) return `${(ms * 1000).toFixed(2)}µs`;
  if (ms < 1000) return `${ms.toFixed(2)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

export const getErrorColor = (type: string): string => {
  switch (type.toLowerCase()) {
    case 'léxico':
      return 'text-yellow-400';
    case 'sintáctico':
      return 'text-orange-400';
    case 'semántico':
      return 'text-red-400';
    case 'ejecución':
      return 'text-red-600';
    default:
      return 'text-gray-400';
  }
};

export const downloadFile = (content: string, filename: string, mimeType: string = 'text/plain') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exampleCode = `funcion decimal absoluto (decimal x) {
    si (x < 0) {
        retornar -x;
    } de lo contrario {
        retornar x;
    }
}

procedimiento figura1 (entero n) {
    cadena cadenaFigura con valor "";
    decimal i con valor (decimal) ((-3 * n) / 2);
    
    mientras (i <= n) {
        cadenaFigura = "";
        decimal j con valor (decimal) ((-3 * n) / 2);

        mientras (j <= (3 * n)) {
            decimal absolutoi con valor absoluto(i);
            decimal absolutoj con valor absoluto(j);

            si ( (absolutoi + absolutoj < n)
                 || ( ((-n / 2) - i) * ((-n / 2) - i) + ((n / 2) - j) * ((n / 2) - j) <= (n * n) / 2 )
                 || ( ((-n / 2) - i) * ((-n / 2) - i) + ((-n / 2) - j) * ((-n / 2) - j) <= (n * n) / 2 ) ) {
                cadenaFigura = cadenaFigura + "* ";
            } de lo contrario {
                cadenaFigura = cadenaFigura + ". ";
            }

            j = j + 1;
        }

        imprimir nl cadenaFigura;
        i = i + 1;
    }

    imprimir nl "Si la figura es un corazón, estás en el buen camino :D";
}

procedimiento metodo1 () {
    ejecutar figura1(10);
}

ejecutar metodo1();
`;