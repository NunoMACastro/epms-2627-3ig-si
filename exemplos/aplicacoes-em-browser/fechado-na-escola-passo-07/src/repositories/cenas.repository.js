// src/repositories/cenas.repository.js: o acesso às cenas na base de dados.
// Das camadas do jogo, é a única que usa o modelo Cena e que escreve os
// filtros na linguagem do MongoDB.
import { Cena } from "../models/cena.model.js";

// A projeção da lista: o editor da história precisa de saber que cena é e se
// acaba a partida, e não do texto nem das escolhas. O _id: 0 esconde o _id,
// porque no jogo uma cena pede-se pelo código.
const CAMPOS_DA_LISTA = { _id: 0, codigo: 1, titulo: 1, final: 1 };

// A ordem da lista: primeiro as cenas em que o jogo continua (final false),
// depois as finais. Há muitas cenas com o mesmo final, e entre elas a base não
// garante ordem nenhuma. O código, que não se repete, desempata.
const ORDEM_DA_LISTA = { final: 1, codigo: 1 };

/**
 * Procura todas as cenas da história, pela ordem em que estão na base.
 * @returns {Promise<object[]>} as cenas, possivelmente nenhuma
 */
export async function procurarTodas() {
  const cenas = await Cena.find({});
  return cenas;
}

/**
 * Constrói o filtro do MongoDB a partir dos critérios de uma pesquisa.
 * @param {object} criterios com final (booleano) e destino (texto), os dois opcionais e já verificados
 * @returns {object} o filtro, vazio quando não há critérios
 */
function construirFiltro(criterios) {
  // O filtro começa vazio e só ganha as condições dos critérios que vieram.
  // Nenhum valor do pedido entra aqui sem ter passado pelo controller.
  const filtro = {};
  if (criterios.final !== undefined) {
    filtro.final = criterios.final;
  }
  if (criterios.destino !== undefined) {
    filtro["escolhas.destino"] = criterios.destino;
  }
  return filtro;
}

/**
 * Procura uma página da lista das cenas que cumprem os critérios.
 * @param {object} criterios com final e destino, os dois opcionais e já verificados
 * @param {number} salto quantas cenas saltar, a contar do início da lista
 * @param {number} limite quantas cenas devolver, no máximo
 * @returns {Promise<object[]>} as cenas da página, só com o código, o título e o final, possivelmente nenhuma
 */
export async function procurarCenas(criterios, salto, limite) {
  const filtro = construirFiltro(criterios);
  // Como na barra do Atlas, primeiro ordena-se, depois salta-se e só no fim
  // se limita, seja qual for a ordem por que se escrevem.
  const cenas = await Cena.find(filtro, CAMPOS_DA_LISTA).sort(ORDEM_DA_LISTA).skip(salto).limit(limite);
  return cenas;
}

/**
 * Conta as cenas que cumprem os critérios, em todas as páginas.
 * @param {object} criterios com final e destino, os dois opcionais e já verificados
 * @returns {Promise<number>} quantas cenas há, possivelmente 0
 */
export async function contarCenas(criterios) {
  const total = await Cena.countDocuments(construirFiltro(criterios));
  return total;
}

/**
 * Procura uma cena pelo código, no campo codigo, e não pelo _id.
 * @param {string} codigo o código da cena, como "corredor"
 * @returns {Promise<object | null>} a cena, ou null se não existir
 */
export async function procurarPorCodigo(codigo) {
  // O find devolve sempre uma lista. Como não há duas cenas com o mesmo
  // código, a lista vem com uma cena, ou vazia.
  const encontradas = await Cena.find({ codigo: codigo });
  if (encontradas.length === 0) {
    return null;
  }
  return encontradas[0];
}

/**
 * Insere uma cena nova. O schema verifica as regras de cada campo antes de
 * inserir; se alguma falhar, a promessa é rejeitada com um ValidationError.
 * @param {object} dados os campos da cena, só os da lista do controller
 * @returns {Promise<object>} a cena inserida, já com o _id que o MongoDB lhe deu
 */
export async function inserirCena(dados) {
  const cena = await Cena.create(dados);
  return cena;
}

/**
 * Altera os campos recebidos de uma cena, e deixa os outros como estão.
 * @param {string} codigo o código da cena
 * @param {object} dados os campos a alterar, só os da lista do controller
 * @returns {Promise<object | null>} a cena depois da alteração, ou null se não existir
 */
export async function alterarPorCodigo(codigo, dados) {
  // Sem as duas opções, o findOneAndUpdate devolvia a cena como estava
  // antes da alteração, e não verificava as regras do schema, que por omissão
  // só correm quando um documento é criado.
  const cena = await Cena.findOneAndUpdate({ codigo: codigo }, dados, {
    returnDocument: "after",
    runValidators: true,
  });
  return cena;
}

/**
 * Procura as cenas que têm pelo menos uma escolha que leva a um código.
 * @param {string} codigo o código da cena de destino
 * @returns {Promise<object[]>} as cenas de onde se chega a esse código, possivelmente nenhuma
 */
export async function procurarOrigens(codigo) {
  // Como o "localizacao.corredor" do tema 02, o ponto escolhe um campo de
  // dentro de outro: aqui, o destino de cada escolha. Numa lista, o filtro
  // escolhe a cena se alguma das escolhas tiver este destino.
  const cenas = await Cena.find({ "escolhas.destino": codigo });
  return cenas;
}

/**
 * Apaga uma cena.
 * @param {string} codigo o código da cena
 * @returns {Promise<void>} cumprida quando a cena foi apagada
 */
export async function apagarPorCodigo(codigo) {
  await Cena.findOneAndDelete({ codigo: codigo });
}
