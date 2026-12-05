
 // Íkaro Freitas de Almeida - 569707
// A opção escolhida para realizar o trabalho foi a implementação da linguagem L
// Estou usando uma estrutura de importar o problema de um arquivo separado, mas pelo o que pesquisei existem outras formas

// recebendo argumentos
const fs = require("fs");  // usando para ler o código escrito no arquivo importado, o .txt

const args = process.argv.slice(2); // recebe os argumentos passados pelo terminal
const verbose = args.includes("-v"); // verifica se o usuário solicitou o modo detalhado (vai ser true ou false)
const positional = args.filter(arg => arg !== "-v"); // cria uma lista sem o argumento -v, deixando o nome do programa e as entradas
const programFile = positional.shift();

 // aqui as entradas são validadas, verifica se o usuário informou um arquivo, verifica entradas válidas, exibe erro
if (!programFile || !programFile.toLowerCase().endsWith(".txt")) {
    console.error("Uso: node linguagemL.js [-v] programa.txt [entradas...]");
    process.exit(1);
}

let inputValues = positional.map(Number);

if (inputValues.some(value => !Number.isSafeInteger(value) || value < 0)) { // exige um número inteiro que o js consiga representar (penso que possa ser considerada uma gambiarra)
    console.error("As entradas devem ser inteiros não negativos.");
    process.exit(1);
}

// a partir daqui eu preparo o estado inicial
let source;

try {
    source = fs.readFileSync(programFile, "utf8");
} catch {
    console.error("Não foi possível abrir o arquivo do programa.");
    process.exit(1);
}

const lines = source.split(/\r?\n/);
