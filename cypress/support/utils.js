/**
 * Gera um CPF válido aleatório (com dígitos verificadores corretos),
 * usando o mesmo algoritmo (módulo 11) implementado na API.
 *
 * Isso existe pra resolver um problema real de testes automatizados:
 * se os testes sempre usassem o MESMO cpf fixo, a segunda execução
 * falharia com 409 (CPF já cadastrado), porque o H2 mantém os dados
 * enquanto a aplicação está no ar. Gerando um CPF novo a cada execução,
 * os testes ficam independentes e podem ser rodados quantas vezes quiser.
 */
function calcularDigitoVerificador(digitos, multiplicadorInicial) {
  let soma = 0;
  let multiplicador = multiplicadorInicial;

  for (const digito of digitos) {
    soma += Number(digito) * multiplicador;
    multiplicador--;
  }

  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function gerarCpfValido() {
  const nove_digitos = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));

  const primeiroDigito = calcularDigitoVerificador(nove_digitos, 10);
  const dezDigitos = [...nove_digitos, primeiroDigito];

  const segundoDigito = calcularDigitoVerificador(dezDigitos, 11);

  return [...dezDigitos, segundoDigito].join("");
}

export function gerarNomeAleatorio() {
  const nomes = ["Maria", "João", "Ana", "Pedro", "Beatriz", "Lucas", "Carla", "Rafael"];
  const sobrenomes = ["Silva", "Souza", "Oliveira", "Costa", "Pereira", "Almeida"];
  const nome = nomes[Math.floor(Math.random() * nomes.length)];
  const sobrenome = sobrenomes[Math.floor(Math.random() * sobrenomes.length)];
  return `${nome} ${sobrenome} - Teste ${Date.now()}`;
}
