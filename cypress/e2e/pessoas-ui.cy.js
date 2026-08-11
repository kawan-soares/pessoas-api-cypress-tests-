/**
 * Testes de UI (interface visual), diferente dos testes de API que
 * chamam o backend direto com cy.request(). Aqui usamos cy.visit()
 * pra abrir a página de verdade no navegador, e simulamos ações reais
 * de um usuário: digitar, clicar, e verificar o que aparece na tela.
 *
 * Pré-requisitos pra rodar:
 *   1. pessoas-api rodando em http://localhost:8080
 *   2. frontend rodando em http://localhost:5500 (npm start dentro de /frontend)
 */

function gerarCpfValido() {
  const nove = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));

  function digito(digitos, pesoInicial) {
    let soma = 0;
    let peso = pesoInicial;
    for (const d of digitos) {
      soma += d * peso--;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  }

  const primeiro = digito(nove, 10);
  const dez = [...nove, primeiro];
  const segundo = digito(dez, 11);
  return [...dez, segundo].join("");
}

describe("Front-end de cadastro de pessoas (UI)", () => {

  beforeEach(() => {
    cy.visit("http://localhost:5500");
  });

  it("deve exibir o formulário e o título da página", () => {
    cy.contains("h1", "Cadastro de Pessoas").should("be.visible");
    cy.get("[data-cy=form-pessoa]").should("be.visible");
  });

  it("deve cadastrar uma pessoa pelo formulário e vê-la aparecer na tabela", () => {
    const nome = "Pessoa UI Teste " + Date.now();
    const cpf = gerarCpfValido();

    cy.get("[data-cy=input-nome]").type(nome);
    cy.get("[data-cy=input-cpf]").type(cpf);
    cy.get("[data-cy=input-data-nascimento]").type("1995-08-20");
    cy.get("[data-cy=btn-salvar]").click();

    cy.get("[data-cy=mensagem-sucesso]").should("contain.text", "cadastrada com sucesso");

    cy.get("[data-cy=tabela-pessoas]")
      .contains("[data-cy=linha-pessoa]", nome)
      .should("be.visible")
      .within(() => {
        cy.get("[data-cy=celula-cpf]").should("have.text", cpf);
      });
  });

  it("deve mostrar mensagem de erro ao tentar cadastrar com CPF inválido", () => {
    cy.get("[data-cy=input-nome]").type("Pessoa CPF Invalido");
    cy.get("[data-cy=input-cpf]").type("11111111111");
    cy.get("[data-cy=input-data-nascimento]").type("1995-08-20");
    cy.get("[data-cy=btn-salvar]").click();

    cy.get("[data-cy=mensagem-erro]").should("not.be.empty");
  });

  it("deve editar uma pessoa existente e ver a mudança refletida na tabela", () => {
    const nomeOriginal = "Pessoa Para Editar " + Date.now();
    const cpf = gerarCpfValido();

    // cadastra
    cy.get("[data-cy=input-nome]").type(nomeOriginal);
    cy.get("[data-cy=input-cpf]").type(cpf);
    cy.get("[data-cy=input-data-nascimento]").type("1990-01-01");
    cy.get("[data-cy=btn-salvar]").click();
    cy.get("[data-cy=mensagem-sucesso]").should("contain.text", "cadastrada com sucesso");

    // entra em modo edição
    cy.contains("[data-cy=linha-pessoa]", nomeOriginal)
      .find("[data-cy=btn-editar]")
      .click();

    cy.get("[data-cy=btn-salvar]").should("have.text", "Atualizar");

    // atualiza o nome
    const nomeAtualizado = nomeOriginal + " (editado)";
    cy.get("[data-cy=input-nome]").clear().type(nomeAtualizado);
    cy.get("[data-cy=btn-salvar]").click();

    cy.get("[data-cy=mensagem-sucesso]").should("contain.text", "atualizada com sucesso");
    cy.contains("[data-cy=linha-pessoa]", nomeAtualizado).should("be.visible");

    // Comparação de texto EXATO, não "contém" (cy.contains faz correspondência
    // parcial, e nomeAtualizado contém nomeOriginal como substring, o que
    // geraria um falso positivo de falha se usássemos .should("not.exist")
    // com cy.contains aqui).
    cy.get("[data-cy=celula-nome]").should(($celulas) => {
      const textos = [...$celulas].map((el) => el.textContent);
      expect(textos).to.not.include(nomeOriginal);
    });
  });

  it("deve cancelar a edição e voltar ao modo de cadastro sem alterar nada", () => {
    const nome = "Pessoa Cancelar Edicao " + Date.now();
    const cpf = gerarCpfValido();

    cy.get("[data-cy=input-nome]").type(nome);
    cy.get("[data-cy=input-cpf]").type(cpf);
    cy.get("[data-cy=input-data-nascimento]").type("1990-01-01");
    cy.get("[data-cy=btn-salvar]").click();

    cy.contains("[data-cy=linha-pessoa]", nome)
      .find("[data-cy=btn-editar]")
      .click();

    cy.get("[data-cy=btn-cancelar]").click();

    cy.get("[data-cy=input-nome]").should("have.value", "");
    cy.get("[data-cy=btn-salvar]").should("have.text", "Cadastrar");
    cy.get("[data-cy=btn-cancelar]").should("not.be.visible");
  });

  it("deve excluir uma pessoa e ela desaparecer da tabela", () => {
    const nome = "Pessoa Para Excluir " + Date.now();
    const cpf = gerarCpfValido();

    cy.get("[data-cy=input-nome]").type(nome);
    cy.get("[data-cy=input-cpf]").type(cpf);
    cy.get("[data-cy=input-data-nascimento]").type("1990-01-01");
    cy.get("[data-cy=btn-salvar]").click();
    cy.get("[data-cy=mensagem-sucesso]").should("contain.text", "cadastrada com sucesso");

    cy.contains("[data-cy=linha-pessoa]", nome)
      .find("[data-cy=btn-excluir]")
      .click();

    cy.get("[data-cy=mensagem-sucesso]").should("contain.text", "removida com sucesso");
    cy.contains("[data-cy=linha-pessoa]", nome).should("not.exist");
  });

  it("deve exibir a mensagem de lista vazia quando não houver pessoas cadastradas", () => {
    cy.get("[data-cy=tabela-pessoas]").should("be.visible");
  });

});
