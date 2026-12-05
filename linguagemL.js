
 // Íkaro Freitas de Almeida - 569707
// A opção escolhida para realizar o trabalho foi a implementação da linguagem L
// Estou usando uma estrutura de importar o problema de um arquivo separado, mas pelo o que pesquisei existem outras formas

// recebendo argumentos
const fs = require("fs");  // usando para ler o código escrito no arquivo importado, o .txt

const args = process.argv.slice(2); // recebe os argumentos passados pelo terminal
const verbose = args.includes("-v"); // verifica se o usuário solicitou o modo detalhado (vai ser true ou false)
const positional = args.filter(arg => arg !== "-v"); // cria uma lista sem o argumento -v, deixando o nome do programa e as entradas
const programFile = positional.shift();
