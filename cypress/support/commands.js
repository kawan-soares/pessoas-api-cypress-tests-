import { gerarCpfValido, gerarNomeAleatorio } from "./utils";

/**
 * Cria uma pessoa válida via API e retorna a resposta completa.
 * Centraliza a criação pra não repetir o mesmo payload em todo teste
 * que precisa "só de uma pessoa cadastrada" como pré-condição.
 */
Cypress.Commands.add("criarPessoaValida", (overrides = {}) => {
  const payload = {
    nome: gerarNomeAleatorio(),
    cpf: gerarCpfValido(),
    dataNascimento: "1990-05-20",
    ...overrides,
  };

  return cy
    .request("POST", "/api/v1/pessoas", payload)
    .then((response) => response);
});

/**
 * Remove uma pessoa pelo id, sem falhar o teste se ela já não existir
 * (failOnStatusCode: false) — útil pra limpeza de dados no afterEach.
 */
Cypress.Commands.add("removerPessoa", (id) => {
  return cy.request({
    method: "DELETE",
    url: `/api/v1/pessoas/${id}`,
    failOnStatusCode: false,
  });
});
