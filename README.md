# pessoas-cypress-completo

Suíte completa de testes automatizados com **Cypress**, testando o microserviço [pessoas-api](https://github.com/kawan-soares/pessoas-api) — tanto pela **API** quanto por uma **interface web de exemplo** incluída neste repositório.

## O que tem aqui

```
├── cypress/
│   ├── e2e/
│   │   ├── pessoas.cadastro.cy.js       → testes de API: POST
│   │   ├── pessoas.consulta.cy.js       → testes de API: GET
│   │   ├── pessoas.atualizacao.cy.js    → testes de API: PUT
│   │   ├── pessoas.remocao.cy.js        → testes de API: DELETE
│   │   ├── pessoas.fluxo-completo.cy.js → teste de API: fluxo E2E do CRUD
│   │   └── pessoas-ui.cy.js             → testes de UI (interface visual)
│   ├── fixtures/                         → dados fixos para casos inválidos
│   └── support/                          → comandos customizados e utilitários
├── frontend/                             → mini front-end usado nos testes de UI
├── cypress.config.js
└── package.json
```

## Pré-requisitos

- Node.js instalado
- O backend [pessoas-api](https://github.com/kawan-soares/pessoas-api) rodando em `http://localhost:8080`
  - Precisa ter o `CorsConfig.java` deste repositório adicionado nele (veja abaixo)

## Como rodar

```bash
npm install
```

**1. Suba o front-end** (usado pelos testes de UI):
```bash
npm run frontend
```
Acesse `http://localhost:5500` para confirmar que está no ar.

**2. Em outro terminal, abra o Cypress:**
```bash
npm run cypress:open
```

Escolha **E2E Testing**, selecione um navegador, e rode qualquer um dos 6 arquivos de teste.

## Sobre o CORS

Como o front-end (porta 5500) e a API (porta 8080) rodam em portas diferentes, o navegador bloqueia as chamadas por padrão (política de CORS). Por isso, o `pessoas-api` precisa ter esta configuração adicionada em `src/main/java/.../config/CorsConfig.java`:

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("*")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS");
    }
}
```

## Estratégia de testes (API vs UI)

| | Testes de API | Testes de UI |
|---|---|---|
| Comando usado | `cy.request()` | `cy.visit()` + `cy.get()` |
| O que valida | Regra de negócio (validação, CPF duplicado, 404, etc) | Experiência real do usuário (preencher formulário, ver tabela atualizar) |
| Velocidade | Rápido | Mais lento (depende de renderização) |
| Quando usar | Sempre que possível — mais estável | Quando o comportamento depende da tela |

## Decisões de design (bom pra explicar em entrevista)

**1. Dados de teste gerados dinamicamente.** Um CPF válido é gerado a cada execução (`cypress/support/utils.js`), usando o mesmo algoritmo de dígito verificador da API. Isso evita que a suíte falhe na segunda execução por CPF duplicado (`409 Conflict`), já que o H2 mantém os dados enquanto a aplicação está no ar.

**2. Seletores `data-cy` no front-end.** Em vez de usar classes CSS ou texto visível como seletor nos testes de UI, todo elemento importante tem um atributo `data-cy` dedicado — isso deixa os testes resistentes a mudanças visuais.

**3. Correção de um falso positivo real.** Durante a construção do teste de edição, uma asserção baseada em `cy.contains(...).should("not.exist")` dava falso positivo de falha, porque `cy.contains` faz correspondência **parcial** de texto — e o nome atualizado continha o nome original como substring. A correção foi comparar o texto **exato** de cada célula da tabela (ver comentário no `pessoas-ui.cy.js`).

**4. Testes de API e UI separados, mas sobre o mesmo sistema.** Isso segue a lógica de pirâmide de testes: a API garante a regra de negócio de forma rápida; a UI garante que o usuário real consegue usar o sistema.

## Cobertura

- **API:** POST, GET, PUT, DELETE — casos válidos, validação de dados (400), CPF duplicado (409), recurso não encontrado (404), fluxo E2E completo
- **UI:** exibição do formulário, cadastro com sucesso, erro de CPF inválido, edição, cancelamento de edição, exclusão, lista vazia
