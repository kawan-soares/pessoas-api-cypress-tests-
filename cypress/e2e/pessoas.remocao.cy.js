describe("Remoção de pessoa - DELETE /api/v1/pessoas/{id}", () => {

  it("deve remover uma pessoa existente e retornar 204", () => {
    cy.criarPessoaValida().then((pessoaCriada) => {
      cy.request("DELETE", `/api/v1/pessoas/${pessoaCriada.body.id}`).then((response) => {
        expect(response.status).to.eq(204);
        expect(response.body).to.be.empty;
      });
    });
  });

  it("a pessoa removida não deve mais existir numa consulta (regressão de integridade)", () => {
    cy.criarPessoaValida().then((pessoaCriada) => {
      cy.request("DELETE", `/api/v1/pessoas/${pessoaCriada.body.id}`).then(() => {
        cy.request({
          method: "GET",
          url: `/api/v1/pessoas/${pessoaCriada.body.id}`,
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(404);
        });
      });
    });
  });

  it("deve retornar 404 ao tentar remover um id que não existe", () => {
    cy.request({
      method: "DELETE",
      url: "/api/v1/pessoas/999999999",
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.eq(404);
    });
  });

  it("deve retornar 404 ao tentar remover a mesma pessoa duas vezes seguidas", () => {
    cy.criarPessoaValida().then((pessoaCriada) => {
      cy.request("DELETE", `/api/v1/pessoas/${pessoaCriada.body.id}`).then(() => {
        cy.request({
          method: "DELETE",
          url: `/api/v1/pessoas/${pessoaCriada.body.id}`,
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(404);
        });
      });
    });
  });

});
