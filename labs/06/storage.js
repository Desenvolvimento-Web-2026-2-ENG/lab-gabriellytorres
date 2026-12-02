const CHAVE_STORAGE = "lista_compras_itens";

export function carregarItens() {
  try {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

    if (!dadosSalvos || dadosSalvos.trim() === "") {
      return [];
    }

    const dadosConvertidos = JSON.parse(dadosSalvos);
    return Array.isArray(dadosConvertidos) ? dadosConvertidos : [];
  } catch (erro) {
    console.error("Erro ao carregar itens do localStorage:", erro);
    return [];
  }
}

export function salvarItens(itens) {
  try {
    const dadosSerializados = JSON.stringify(itens);
    localStorage.setItem(CHAVE_STORAGE, dadosSerializados);
  } catch (erro) {
    console.error("Erro ao salvar itens no localStorage:", erro);
  }
}
