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


const instructions = []; // armazena as instruções válidas que serão executadas
const labels = new Map(); // armazena os rótulos e a posição de cada instrução correspondente
const variables = new Map(); // armazena os valores das variáveis, que são X1, Y, Z1, Z2 e etc

inputValues.forEach((value, index) => {
    variables.set(`X${index + 1}`, value);
});

variables.set("Y", 0);


// essa função serve pra consultar e moddificar variáveis
function getVariable(name) {
    if (!/^(X\d+|Z\d+|Y)$/.test(name)) {
        throw new Error(`Variável inválida: ${name}`);
    }

    if (!variables.has(name)) {
        variables.set(name, 0);
    }

    return variables.get(name);
}

function setVariable(name, value) {
    getVariable(name);
    variables.set(name, value);
}


// aqui fica o parser, que vai interpretar os rótulos e as instruções
function parseInstruction(line, lineNumber) {
    let text = line.trim(); // recebe o texto de uma linha e seu número no arquivo
    let label = null;

    if (text === "" || text.startsWith("#")) {
        return null;
    }

    const labelMatch = text.match(/^([A-Za-z]\w*)\s*:\s*(.*)$/); // procura um rótulo no início da linha, tipo I1:

    if (labelMatch) {
        label = labelMatch[1];
        text = labelMatch[2].trim();
    }

    if (text === "") {
        return { label, type: "empty", lineNumber };
    }

    // a partir daqui que ele verifica o tipo de operação
    let match = text.match(/^([XZ]\d+|Y)\s*(?:<-|←)\s*([XZ]\d+|Y)\s*\+\s*1$/);

    if (match) {
        if (match[1] !== match[2]) {
            throw new Error(`Linha ${lineNumber}: a variável de destino deve ser igual à variável alterada.`);
        }

        return { label, type: "inc", variable: match[1], lineNumber };
    }

    match = text.match(/^([XZ]\d+|Y)\s*(?:<-|←)\s*([XZ]\d+|Y)\s*-\s*1$/);

    if (match) {
        if (match[1] !== match[2]) {
            throw new Error(`Linha ${lineNumber}: a variável de destino deve ser igual à variável alterada.`);
        }

        return { label, type: "dec", variable: match[1], lineNumber };
    }

    // aqui a expressão reconhece comandos como IF X1 != 0 GOTO I4
    match = text.match(/^IF\s+([XZ]\d+|Y)\s*(?:!=|≠)\s*0\s+GOTO\s+([A-Za-z]\w*)$/i);

    if (match) {
        return {
            label,
            type: "if",
            variable: match[1],
            target: match[2],
            lineNumber
        };
    }

    throw new Error(`Instrução inválida na linha ${lineNumber}: ${text}`);
}


// essa parte prepara os rótulos
try {
    lines.forEach((line, index) => {
        const instruction = parseInstruction(line, index + 1);

        if (!instruction) {
            return;
        }

        if (instruction.label) {
            if (labels.has(instruction.label)) {
                throw new Error(`Rótulo duplicado: ${instruction.label}`);
            }

            labels.set(instruction.label, instructions.length);
        }

        if (instruction.type !== "empty") {
            instructions.push(instruction);
        }
    });

    for (const instruction of instructions) {
        if (instruction.type === "if" && !labels.has(instruction.target)) {
            throw new Error(`Rótulo inexistente: ${instruction.target}`);
        }
    }
} catch (error) {
    console.error(`Erro: ${error.message}`);
    process.exit(1);
}


// a partir daqui as instruções são finalmente executadas
try {
    let pc = 0; // aponta sempre pre primeira instrução

    while (pc < instructions.length) {
        const instruction = instructions[pc];
        let nextPc = pc + 1;

        // incremento
        if (instruction.type === "inc") {
            const value = getVariable(instruction.variable) + 1;
            setVariable(instruction.variable, value);
        } else if (instruction.type === "dec") { // decremento
            const value = Math.max(0, getVariable(instruction.variable) - 1); // essa parte é importante pq garante que o resuktado vai ser positivo
            setVariable(instruction.variable, value);
        } else if (instruction.type === "if") {
            const value = getVariable(instruction.variable);
            const condition = value !== 0;

            if (condition) {
                nextPc = labels.get(instruction.target);
            }
        }

        pc = nextPc;
    }
} catch (error) {
    console.error(`Erro: ${error.message}`);
    process.exit(1);
}


// a partir daqui as instruções são finalmente executadas
try {
    let pc = 0; // aponta sempre pre primeira instrução

    while (pc < instructions.length) {
        const instruction = instructions[pc];
        let nextPc = pc + 1;

        // incremento
        if (instruction.type === "inc") {
            const value = getVariable(instruction.variable) + 1;
            setVariable(instruction.variable, value);
        } else if (instruction.type === "dec") { // decremento
            const value = Math.max(0, getVariable(instruction.variable) - 1); // essa parte é importante pq garante que o resuktado vai ser positivo
            setVariable(instruction.variable, value);
        } else if (instruction.type === "if") {
            const value = getVariable(instruction.variable);
            const condition = value !== 0;

            if (condition) {
                nextPc = labels.get(instruction.target);
            }
        }

        pc = nextPc;
    }
} catch (error) {
    console.error(`Erro: ${error.message}`);
    process.exit(1);
}


// a partir daqui as instruções são finalmente executadas
try {
    let pc = 0; // aponta sempre pre primeira instrução
    let step = 0; // conta os comandos que já foram executados

    while (pc < instructions.length) {
        const instruction = instructions[pc];
        const currentPosition = pc;
        let nextPc = pc + 1;
        let description = "";

        // incremento
        if (instruction.type === "inc") {
            const value = getVariable(instruction.variable) + 1;
            setVariable(instruction.variable, value);
            description = `${instruction.variable} <- ${instruction.variable} + 1`;
        } else if (instruction.type === "dec") { // decremento
            const value = Math.max(0, getVariable(instruction.variable) - 1); // essa parte é importante pq garante que o resuktado vai ser positivo
            setVariable(instruction.variable, value);
            description = `${instruction.variable} <- ${instruction.variable} - 1`;
        } else if (instruction.type === "if") {
            const value = getVariable(instruction.variable);
            const condition = value !== 0;
            description = `IF ${instruction.variable} != 0 GOTO ${instruction.target}`;

            if (condition) {
                nextPc = labels.get(instruction.target);
                description += " (verdadeiro)";
            } else {
                description += " (falso)";
            }
        }

        // mostrando os estados das variáveis a cada passo
        step++;

        if (verbose) {
            const state = Object.fromEntries(
                [...variables.entries()].sort(([a], [b]) => a.localeCompare(b))
            );

            console.log(`Passo ${step} | Linha ${instruction.lineNumber} | ${description}`);
            console.log(state);
            console.log("--------------------");
        }

        pc = nextPc;
    }
    // pequeno teste de erros
} catch (error) {
    console.error(`Erro: ${error.message}`);
    process.exit(1);
}

// programa encerrando
console.log("Execução finalizada.");
console.log("Valores finais:");
for (const [name, value] of [...variables.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(`${name} = ${value}`);
}

