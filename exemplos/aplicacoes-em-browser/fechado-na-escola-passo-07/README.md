![Cabeçalho](../../../imagens/cabecalho.png)

# Fechado na escola, no fim do passo 7

Este é o jogo Fechado na escola como fica no fim do passo 7, o [laboratório do tema 06 Cookies e sessões](../../../01-aplicacoes-em-browser/laboratorios/06-cookies-e-sessoes-laboratorio.md). O jogo lembra-se da partida de cada browser: cada escolha junta uma cena ao percurso, guardado numa sessão. A página da cena mostra "Por onde passaste", e o menu leva de volta à cena onde o jogador está. "Desistir e voltar ao início" apaga a sessão no servidor e o cookie no browser. O jogo tem também o seu aspeto, uma folha de caderno à luz da lanterna do telemóvel, que vem pronto no `public/estilos.css`. É usado no tema [06 Cookies e sessões](../../../01-aplicacoes-em-browser/06-cookies-e-sessoes.md).

Parte do [passo 6](https://github.com/NunoMACastro/epms-2627-3ig-lp/blob/main/exemplos/acesso-a-dados/fechado-na-escola-passo-06/README.md), feito em Linguagens de Programação, e é o ponto de partida do passo 8, em Linguagens de Programação. Se faltaste ao passo 7, ou se o teu projeto não arranca, copia esta pasta e continua daqui.

## O que está nesta pasta

- `src/server.js`: o arranque do jogo, que lê o segredo da sessão do `.env` e não arranca sem ele. Tem o middleware das sessões, o que dá a cena atual a todas as páginas e o `express.static`, que envia a pasta `public` ao browser.
- `public/estilos.css`: o aspeto do jogo, que vem pronto e se copia tal como está.
- `src/controllers/paginas.controller.js`: as páginas do jogo, com o percurso da partida na sessão, as escolhas que o juntam e o fim da partida, com o `destroy` e o `clearCookie`. A página inicial tem a pergunta do jogo como título.
- `src/rotas/paginas.rotas.js`: que pedido de página vai para que função do controller, com as escolhas em `POST` e o `POST /partida/fim`.
- `views/cena.ejs`: a página de uma cena, com uma escolha por botão, "Por onde passaste" e os botões "Desistir e voltar ao início" e "Jogar outra vez".
- `views/partials/cabecalho.ejs`: o início de todas as páginas, com a ligação ao `estilos.css` e a abertura da folha onde fica cada página. O menu tem o nome do jogo e, quando há uma partida, "Continuar a partida".
- `views/partials/rodape.ejs`: o fim de todas as páginas, que fecha a folha.
- `views/inicio.ejs`, `views/cena-nova.ejs` e `views/erro.ejs`: as outras páginas, como no passo 6, com as classes do `estilos.css`. A cena nova ganha a ajuda no código e o rótulo "O que o jogador pode fazer".
- `contrato-da-api.md`: o contrato da API, igual ao do passo 6. A API não usa a sessão.
- `src/rotas/cenas.rotas.js`, `src/controllers/cenas.controller.js`, `src/services/cenas.service.js` e `src/repositories/cenas.repository.js`: a API em camadas, como no passo 6.
- `src/db/mongoose.js`, `src/models/cena.model.js`, `src/seed.js` e `src/medir-procura.js`: a ligação, o modelo, as cenas da base de teste e a medição do índice, como no passo 6.
- `package.json` e `package-lock.json`: o projeto e as versões exatas dos pacotes, agora com o `express-session`.
- `.env.example` e `.gitignore`: a configuração sem segredos, já com a base de teste e a linha do segredo da sessão, e o que o Git ignora.

## Como correr

Precisas do Node.js 22 ou mais recente, do teu cluster no Atlas e de internet. Copia esta pasta para fora do repositório e, num terminal dentro dela:

```bash
npm install
cp .env.example .env
```

No Windows, na linha de comandos clássica (cmd), o segundo comando é `copy .env.example .env`.

Abre o `.env` e escreve na linha `MONGODB_URI=` a cadeia de ligação do teu cluster, com a palavra-passe do utilizador da base de dados. Encontras a cadeia no Atlas como na [fase 2 do laboratório do passo 1](https://github.com/NunoMACastro/epms-2627-3ig-lp/blob/main/01-acesso-a-dados/laboratorios/03-arquitetura-e-setup-node-laboratorio.md#fase-2-o-segredo-fica-só-no-servidor). A linha `DB_NAME=` já diz `fechado-na-escola-teste`. Na linha `SESSION_SECRET=`, escreve um texto longo e aleatório, que este comando te dá:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Depois, reconstrói a base de teste e liga o servidor:

```bash
npm run seed
npm run dev
```

O que deves ver: o seed escreve `Ligada à base de dados fechado-na-escola-teste`, uma linha com as cenas apagadas e `Inseridas 11 cenas`. O servidor escreve a mesma linha da base e `Fechado na escola em http://localhost:3000`. Sem o segredo, escreve `Falta o SESSION_SECRET no ficheiro .env.` e não arranca. No browser, abre `http://localhost:3000/`: a página é uma folha de caderno numa mesa escura, com a pergunta "Consegues sair sem que ninguém dê por ti?". Carrega em "Começar" e faz duas escolhas: a página mostra "Por onde passaste", e o menu, "Continuar a partida". Numa janela anónima, o jogo começa sem partida. "Desistir e voltar ao início" volta à página inicial, sem "Continuar a partida". Para parar, Ctrl+C.

Se alguma coisa falhar, os problemas mais comuns estão no fim do laboratório, em [Se alguma coisa falhar](../../../01-aplicacoes-em-browser/laboratorios/06-cookies-e-sessoes-laboratorio.md#se-alguma-coisa-falhar).

## Versões e compatibilidade

As versões usadas são o Node.js 26 e o npm 11. O `package-lock.json` fixa o Express 5.3.0, o Mongoose 9.11.4 e o EJS 7.0.1, como no passo 6. O pacote novo, o `express-session`, fica na versão do guia, a 1.19.0. As sessões ficam na memória do servidor, no `MemoryStore`, que só serve para desenvolvimento: quando o jogo reinicia, as partidas desaparecem.

![Rodapé](../../../imagens/rodape.png)
