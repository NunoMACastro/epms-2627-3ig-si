// src/medir-procura.js: mostra quanto trabalho tem a base para encontrar uma cena pelo código.
// Corre-se à parte, com npm run medir. Não muda nada na base: pede ao MongoDB
// que conte o que leu para responder à mesma consulta que o jogo faz a cada cena.
import mongoose from "mongoose";
import { ligarBaseDeDados } from "./db/mongoose.js";
import { Cena } from "./models/cena.model.js";

try {
  await ligarBaseDeDados();
  // O Mongoose cria os índices do modelo quando se liga, sem esperar por eles.
  // O init devolve a promessa dessa criação: com o await, a medição só começa
  // depois de os índices existirem.
  await Cena.init();
  // O explain não devolve a cena: devolve o relatório de como a base a procurou.
  // Com "executionStats", o relatório traz os números da execução.
  const relatorio = await Cena.find({ codigo: "sala-12" }).explain("executionStats");
  const numeros = relatorio.executionStats;
  console.log(`Cenas devolvidas: ${numeros.nReturned}`);
  console.log(`Cenas lidas pela base: ${numeros.totalDocsExamined}`);
} catch (erro) {
  console.error(`A medição falhou: ${erro.message}`);
}

// Como no seed: sem fechar a ligação, o programa não voltava ao terminal.
await mongoose.disconnect();
