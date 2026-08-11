import { gerarCpfValido, gerarNomeAleatorio } from "../support/utils";

describe("Cadastro de pessoa - POST /api/v1/pessoas", () => {

  context("Casos válidos", () => {
    it("deve cadastrar uma pessoa com dados válidos e retornar 201", () => {
      const payload = {
        nome: gerarNomeAleatorio(),
        cpf: gerarCpfValido(),
        dataNascimento: "1990-05-20",
      };

      cy.request("POST", "/api/v1/pessoas", payload).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body).to.have.property("id");
        expect(response.body.nome).to.eq(payload.nome);
        expect(response.body.cpf).to.eq(payload.cpf);
        expect(response.body.dataNascimento).to.eq(payload.dataNascimento);
      });
    });

    it("deve aceitar CPF enviado com máscara (pontos e traço) e salvar só os números", () => {
      const cpfLimpo = gerarCpfValido();
      const cpfComMascara = `${cpfLimpo.slice(0, 3)}.${cpfLimpo.slice(3, 6)}.${cpfLimpo.slice(6, 9)}-${cpfLimpo.slice(9)}`;

      cy.criarPessoaValida({ cpf: cpfComMascara }).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body.cpf).to.eq(cpfLimpo);
      });
    });

    it("deve retornar o header Location apontando para o recurso criado", () => {
      cy.criarPessoaValida().then((response) => {
        expect(response.headers).to.have.property("location");
        expect(response.headers.location).to.include(`/api/v1/pessoas/${response.body.id}`);
      });
    });
  });

  context("Casos inválidos (validação de dados)", () => {
    it("deve retornar 400 quando o nome estiver em branco", () => {
      cy.fixture("pessoaNomeEmBranco").then((payload) => {
        cy.request({
          method: "POST",
          url: "/api/v1/pessoas",
          body: payload,
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(400);
          expect(response.body.mensagem).to.include("validação");
        });
      });
    });

    it("deve retornar 400 quando o CPF for inválido (dígito verificador incorreto)", () => {
      cy.fixture("pessoaCpfInvalido").then((payload) => {
        cy.request({
          method: "POST",
          url: "/api/v1/pessoas",
          body: payload,
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(400);
        });
      });
    });

    it("deve retornar 400 quando a data de nascimento estiver no futuro", () => {
      cy.fixture("pessoaDataFutura").then((payload) => {
        cy.request({
          method: "POST",
          url: "/api/v1/pessoas",
          body: { ...payload, cpf: gerarCpfValido() },
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(400);
        });
      });
    });

    it("deve retornar 400 quando o corpo da requisição estiver vazio", () => {
      cy.request({
        method: "POST",
        url: "/api/v1/pessoas",
        body: {},
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(400);
      });
    });
  });

  context("Regra de negócio - CPF duplicado", () => {
    it("deve retornar 409 ao tentar cadastrar um CPF que já existe", () => {
      cy.criarPessoaValida().then((pessoaCriada) => {
        cy.request({
          method: "POST",
          url: "/api/v1/pessoas",
          body: {
            nome: gerarNomeAleatorio(),
            cpf: pessoaCriada.body.cpf,
            dataNascimento: "1985-01-01",
          },
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.eq(409);
          expect(response.body.mensagem).to.include(pessoaCriada.body.cpf);
        });
      });
    });
  });

});
