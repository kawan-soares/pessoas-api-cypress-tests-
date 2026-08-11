describe("Consulta de pessoas - GET /api/v1/pessoas", () => {

  context("Listagem geral", () => {
    it("deve listar as pessoas cadastradas incluindo uma recém-criada", () => {
      cy.criarPessoaValida().then((pessoaCriada) => {
        cy.request("GET", "/api/v1/pessoas").then((response) => {
          expect(response.status).to.eq(200);
          expect(response.body).to.be.an("array");

          const encontrada = response.body.find((p) => p.id === pessoaCriada.body.id);
          expect(encontrada).to.not.be.undefined;
          expect(encontrada.nome).to.eq(pessoaCriada.body.nome);
        });
      });
    });

    it("cada pessoa da lista deve conter os campos esperados", () => {
      cy.criarPessoaValida().then(() => {
        cy.request("GET", "/api/v1/pessoas").then((response) => {
          response.body.forEach((pessoa) => {
            expect(pessoa).to.have.all.keys("id", "nome", "cpf", "dataNascimento");
          });
        });
      });
    });
  });

  context("Busca por id", () => {
    it("deve retornar 200 e os dados corretos ao buscar uma pessoa existente", () => {
      cy.criarPessoaValida().then((pessoaCriada) => {
        cy.request("GET", `/api/v1/pessoas/${pessoaCriada.body.id}`).then((response) => {
          expect(response.status).to.eq(200);
          expect(response.body).to.deep.eq(pessoaCriada.body);
        });
      });
    });

    it("deve retornar 404 ao buscar um id que não existe", () => {
      const idInexistente = 999999999;

      cy.request({
        method: "GET",
        url: `/api/v1/pessoas/${idInexistente}`,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(404);
        expect(response.body.mensagem).to.include(String(idInexistente));
      });
    });

    it("deve retornar erro ao buscar com um id em formato inválido (não numérico)", () => {
      cy.request({
        method: "GET",
        url: "/api/v1/pessoas/abc",
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });
  });

});
