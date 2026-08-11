import { gerarCpfValido, gerarNomeAleatorio } from "../support/utils";

describe("Atualização de pessoa - PUT /api/v1/pessoas/{id}", () => {

  it("deve atualizar o nome de uma pessoa existente e retornar 200", () => {
    cy.criarPessoaValida().then((pessoaCriada) => {
      const novoNome = "Nome Atualizado - " + Date.now();

      cy.request("PUT", `/api/v1/pessoas/${pessoaCriada.body.id}`, {
        nome: novoNome,
        cpf: pessoaCriada.body.cpf,
        dataNascimento: pessoaCriada.body.dataNascimento,
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.nome).to.eq(novoNome);
        expect(response.body.id).to.eq(pessoaCriada.body.id);
      });
    });
  });

  it("deve refletir a atualização numa consulta posterior (GET)", () => {
    cy.criarPessoaValida().then((pessoaCriada) => {
      const novaData = "1985-03-15";

      cy.request("PUT", `/api/v1/pessoas/${pessoaCriada.body.id}`, {
        nome: pessoaCriada.body.nome,
        cpf: pessoaCriada.body.cpf,
        dataNascimento: novaData,
      }).then(() => {
        cy.request("GET", `/api/v1/pessoas/${pessoaCriada.body.id}`).then((response) => {
          expect(response.body.dataNascimento).to.eq(novaData);
        });
      });
    });
  });

  it("deve retornar 404 ao tentar atualizar um id que não existe", () => {
    cy.request({
      method: "PUT",
      url: "/api/v1/pessoas/999999999",
      body: {
        nome: gerarNomeAleatorio(),
        cpf: gerarCpfValido(),
        dataNascimento: "1990-05-20",
      },
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(404);
    });
  });

  it("deve retornar 409 ao tentar atualizar usando o CPF de outra pessoa já cadastrada", () => {
    cy.criarPessoaValida().then((pessoaA) => {
      cy.criarPessoaValida().then((pessoaB) => {
        cy.request({
          method: "PUT",
          url: `/api/v1/pessoas/${pessoaA.body.id}`,
          body: {
            nome: pessoaA.body.nome,
            cpf: pessoaB.body.cpf,
            dataNascimento: pessoaA.body.dataNascimento,
          },
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(409);
        });
      });
    });
  });

  it("deve retornar 400 ao atualizar com dados inválidos", () => {
    cy.criarPessoaValida().then((pessoaCriada) => {
      cy.request({
        method: "PUT",
        url: `/api/v1/pessoas/${pessoaCriada.body.id}`,
        body: {
          nome: "",
          cpf: pessoaCriada.body.cpf,
          dataNascimento: pessoaCriada.body.dataNascimento,
        },
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(400);
      });
    });
  });

});
