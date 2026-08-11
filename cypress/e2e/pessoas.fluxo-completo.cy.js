import { gerarCpfValido, gerarNomeAleatorio } from "../support/utils";

/**
 * Este teste representa o "caminho feliz" completo: cria, consulta,
 * atualiza, consulta de novo pra confirmar a mudança, remove, e confirma
 * que foi removido. É o tipo de teste que dá confiança de que o fluxo
 * real de uso da API funciona de ponta a ponta, não só cada endpoint
 * isolado.
 */
describe("Fluxo completo do CRUD de pessoas (E2E)", () => {

  it("deve executar o ciclo de vida completo: criar -> buscar -> atualizar -> confirmar -> remover -> confirmar remoção", () => {
    const cpf = gerarCpfValido();
    const nomeOriginal = gerarNomeAleatorio();
    let idCriado;

    // 1. Cria a pessoa
    cy.request("POST", "/api/v1/pessoas", {
      nome: nomeOriginal,
      cpf: cpf,
      dataNascimento: "1992-07-10",
    }).then((respostaCriacao) => {
      expect(respostaCriacao.status).to.eq(201);
      idCriado = respostaCriacao.body.id;

      // 2. Busca a pessoa recém-criada
      return cy.request("GET", `/api/v1/pessoas/${idCriado}`);
    }).then((respostaBusca) => {
      expect(respostaBusca.status).to.eq(200);
      expect(respostaBusca.body.nome).to.eq(nomeOriginal);

      // 3. Atualiza o nome
      const nomeAtualizado = nomeOriginal + " (atualizado)";
      return cy.request("PUT", `/api/v1/pessoas/${idCriado}`, {
        nome: nomeAtualizado,
        cpf: cpf,
        dataNascimento: "1992-07-10",
      }).then((respostaAtualizacao) => {
        expect(respostaAtualizacao.status).to.eq(200);
        expect(respostaAtualizacao.body.nome).to.eq(nomeAtualizado);
        return nomeAtualizado;
      });
    }).then((nomeAtualizado) => {

      // 4. Confirma que a atualização persistiu
      return cy.request("GET", `/api/v1/pessoas/${idCriado}`).then((respostaConfirmacao) => {
        expect(respostaConfirmacao.body.nome).to.eq(nomeAtualizado);
      });
    }).then(() => {

      // 5. Remove a pessoa
      return cy.request("DELETE", `/api/v1/pessoas/${idCriado}`).then((respostaRemocao) => {
        expect(respostaRemocao.status).to.eq(204);
      });
    }).then(() => {

      // 6. Confirma que não existe mais
      cy.request({
        method: "GET",
        url: `/api/v1/pessoas/${idCriado}`,
        failOnStatusCode: false,
      }).then((respostaFinal) => {
        expect(respostaFinal.status).to.eq(404);
      });
    });
  });

});
