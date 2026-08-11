const API_URL = "http://localhost:8080/api/v1/pessoas";

const form = document.getElementById("form-pessoa");
const inputId = document.getElementById("pessoa-id");
const inputNome = document.getElementById("nome");
const inputCpf = document.getElementById("cpf");
const inputData = document.getElementById("dataNascimento");
const mensagemErro = document.getElementById("mensagem-erro");
const mensagemSucesso = document.getElementById("mensagem-sucesso");
const corpoTabela = document.getElementById("corpo-tabela");
const listaVazia = document.getElementById("lista-vazia");
const btnSalvar = document.getElementById("btn-salvar");
const btnCancelar = document.getElementById("btn-cancelar");

function limparMensagens() {
    mensagemErro.textContent = "";
    mensagemSucesso.textContent = "";
}

function entrarEmModoEdicao(pessoa) {
    inputId.value = pessoa.id;
    inputNome.value = pessoa.nome;
    inputCpf.value = pessoa.cpf;
    inputData.value = pessoa.dataNascimento;
    btnSalvar.textContent = "Atualizar";
    btnCancelar.style.display = "inline-block";
    limparMensagens();
    inputNome.focus();
}

function sairDoModoEdicao() {
    form.reset();
    inputId.value = "";
    btnSalvar.textContent = "Cadastrar";
    btnCancelar.style.display = "none";
}

async function carregarPessoas() {
    const resposta = await fetch(API_URL);
    const pessoas = await resposta.json();

    corpoTabela.innerHTML = "";

    if (pessoas.length === 0) {
        listaVazia.style.display = "block";
        return;
    }

    listaVazia.style.display = "none";

    pessoas.forEach((pessoa) => {
        const linha = document.createElement("tr");
        linha.setAttribute("data-cy", "linha-pessoa");
        linha.setAttribute("data-id", pessoa.id);

        linha.innerHTML = `
            <td data-cy="celula-nome">${pessoa.nome}</td>
            <td data-cy="celula-cpf">${pessoa.cpf}</td>
            <td data-cy="celula-data">${pessoa.dataNascimento}</td>
            <td>
                <button type="button" class="link" data-cy="btn-editar" data-id="${pessoa.id}">Editar</button>
                <button type="button" class="link excluir" data-cy="btn-excluir" data-id="${pessoa.id}">Excluir</button>
            </td>
        `;

        corpoTabela.appendChild(linha);
    });
}

form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limparMensagens();

    const payload = {
        nome: inputNome.value.trim(),
        cpf: inputCpf.value.trim(),
        dataNascimento: inputData.value,
    };

    const id = inputId.value;
    const url = id ? `${API_URL}/${id}` : API_URL;
    const metodo = id ? "PUT" : "POST";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const corpo = await resposta.json();

        if (!resposta.ok) {
            const detalhe = corpo.detalhes && corpo.detalhes.length > 0
                ? corpo.detalhes.join(" | ")
                : corpo.mensagem;
            mensagemErro.textContent = detalhe;
            return;
        }

        mensagemSucesso.textContent = id
            ? "Pessoa atualizada com sucesso!"
            : "Pessoa cadastrada com sucesso!";

        sairDoModoEdicao();
        await carregarPessoas();
    } catch (erro) {
        mensagemErro.textContent = "Não foi possível conectar à API. Verifique se ela está rodando.";
    }
});

corpoTabela.addEventListener("click", async (evento) => {
    const id = evento.target.getAttribute("data-id");
    if (!id) return;

    if (evento.target.matches("[data-cy='btn-editar']")) {
        const resposta = await fetch(`${API_URL}/${id}`);
        const pessoa = await resposta.json();
        entrarEmModoEdicao(pessoa);
    }

    if (evento.target.matches("[data-cy='btn-excluir']")) {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        mensagemSucesso.textContent = "Pessoa removida com sucesso!";
        await carregarPessoas();
    }
});

btnCancelar.addEventListener("click", () => {
    sairDoModoEdicao();
    limparMensagens();
});

carregarPessoas();
