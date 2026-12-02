import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";
import { carregarItens, salvarItens } from "./storage.js";

const api = new ComprasApi();
const orcamento = new ControleOrcamento(100);
let itens = [];

const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");
const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");

const elMensagem = document.querySelector("#mensagem");
const elQtdItens = document.querySelector("#qtd-itens");
const elTotal = document.querySelector("#total");
const elSaldo = document.querySelector("#saldo");
const elDesconto = document.querySelector("#desconto");
const elStatusOrcamento = document.querySelector("#status-orcamento");
const elLista = document.querySelector("#lista");

function validarEntrada(nome, preco, quantidade) {
  if (!nome || nome.trim() === "") {
    return "Por favor, informe o nome do item.";
  }
  if (Number.isNaN(preco) || preco <= 0) {
    return "O preço deve ser um valor maior que zero.";
  }
  if (Number.isNaN(quantidade) || quantidade < 1) {
    return "A quantidade deve ser no mínimo 1.";
  }
  return "";
}

function atualizarTela() {
  elLista.textContent = "";

  for (const item of itens) {
    const li = document.createElement("li");
    li.textContent = item.formatarTexto();
    elLista.appendChild(li);
  }

  const resumo = orcamento.calcularResumo(itens);

  elQtdItens.textContent = resumo.quantidadeItens;
  elTotal.textContent = `R$ ${resumo.total.toFixed(2)}`;
  elSaldo.textContent = `R$ ${resumo.saldo.toFixed(2)}`;

  if (resumo.estourado) {
    elStatusOrcamento.textContent = "Orçamento estourado!";
    elStatusOrcamento.classList.add("alerta");
  } else {
    elStatusOrcamento.textContent = "Dentro do orçamento";
    elStatusOrcamento.classList.remove("alerta");
  }

  if (resumo.valorComDesconto !== null) {
    elDesconto.textContent = `Total com 10% de desconto: R$ ${resumo.valorComDesconto.toFixed(2)}`;
  } else {
    elDesconto.textContent = "";
  }
}

async function carregarLista() {
  elMensagem.textContent = "Carregando lista...";

  try {
    const dadosApi = await api.listar();
    itens = dadosApi.map((dado) => new ItemCompra(dado));
    salvarItens(itens);

    if (itens.length === 0) {
      elMensagem.textContent = "Nenhum item na lista.";
    } else {
      elMensagem.textContent = "";
    }
  } catch (erro) {
    const dadosLocais = carregarItens();
    if (dadosLocais.length > 0) {
      itens = dadosLocais.map((item) => new ItemCompra(item));
      elMensagem.textContent = "Modo offline: exibindo dados salvos localmente.";
    } else {
      elMensagem.textContent = erro.message;
    }
  } finally {
    atualizarTela();
  }
}

function eventListeners() {
  btnAdicionar.addEventListener("click", async () => {
    const nome = inputNome.value.trim();
    const preco = parseFloat(inputPreco.value);
    const quantidade = parseInt(inputQuantidade.value, 10);
    const categoriaValor = inputCategoria.value.trim();

    const erro = validarEntrada(nome, preco, quantidade);
    if (erro !== "") {
      elMensagem.textContent = erro;
      return;
    }

    const payload = {
      nome,
      preco,
      quantidade,
      detalhes: categoriaValor ? { categoria: categoriaValor } : null
    };

    elMensagem.textContent = "Salvando item...";
    btnAdicionar.disabled = true;

    try {
      const itemCriado = await api.criar(payload);
      const novaInstancia = new ItemCompra({
        ...payload,
        id: itemCriado.id
      });

      itens = [...itens, novaInstancia];
      salvarItens(itens);
      elMensagem.textContent = "";

      inputNome.value = "";
      inputPreco.value = "";
      inputQuantidade.value = "1";
      inputCategoria.value = "";
      inputNome.focus();

      atualizarTela();
    } catch (erroApi) {
      elMensagem.textContent = erroApi.message;
    } finally {
      btnAdicionar.disabled = false;
    }
  });

  btnDesfazer.addEventListener("click", () => {
    if (itens.length > 0) {
      itens = itens.slice(0, -1);
      salvarItens(itens);
      elMensagem.textContent = "";
      atualizarTela();
    }
  });

  btnLimpar.addEventListener("click", () => {
    itens = [];
    salvarItens(itens);
    elMensagem.textContent = "";
    atualizarTela();
  });
}

eventListeners();
carregarLista();
