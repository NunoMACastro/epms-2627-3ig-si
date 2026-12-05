![Cabeçalho](../../imagens/cabecalho.png)

# Laboratório: Cookies e sessões

## O que vais construir

Vais fazer o passo 7 de Fechado na escola: o jogo lembra-se da partida de cada browser e ganha um aspeto, que vem pronto. Cada cena mostra "Por onde passaste", e o menu leva-te à cena onde estavas.

![A página "A sala 12" no fim do passo 7: uma folha de caderno numa mesa escura, com as escolhas, "Por onde passaste" e o botão "Desistir e voltar ao início".](../../imagens/fechado-na-escola-passo-07-resultado.png)

```text
fechado-na-escola/
├── .env                               ganha o segredo da sessão, e não vai para o Git
├── .env.example                       ganha a linha do segredo, vazia
├── contrato-da-api.md                 não muda
├── package.json                       ganha o express-session
├── package-lock.json                  ganha o express-session
├── public/
│   └── estilos.css                    novo: o aspeto do jogo, copiado do exemplo
├── views/
│   ├── cena-nova.ejs                  a ajuda no campo do código e a etiqueta da escolha
│   ├── inicio.ejs                     o botão "Começar"; a pergunta passa a título
│   ├── cena.ejs                       as escolhas em POST, "Por onde passaste" e os botões que terminam a partida
│   ├── erro.ejs                       o botão "Voltar ao início"
│   └── partials/
│       ├── cabecalho.ejs              o aspeto, o nome do jogo e "Continuar a partida"
│       └── rodape.ejs                 fecha a folha onde fica cada página
└── src/
    ├── server.js                      a pasta public, o segredo, o middleware das sessões e a cena atual para todas as páginas
    ├── seed.js                        não muda
    ├── medir-procura.js               não muda
    ├── db/
    │   └── mongoose.js                não muda
    ├── models/
    │   └── cena.model.js              não muda
    ├── repositories/
    │   └── cenas.repository.js        não muda
    ├── services/
    │   └── cenas.service.js           não muda
    ├── controllers/
    │   ├── cenas.controller.js        não muda
    │   └── paginas.controller.js      a pergunta da página inicial, o percurso na sessão e o fim da partida
    └── rotas/
        ├── cenas.rotas.js             não muda
        └── paginas.rotas.js           as escolhas em POST e o fim da partida
```

1. [Fase 1: O HTTP não se lembra de nada](#fase-1-o-http-não-se-lembra-de-nada)
2. [Fase 2: Um formulário que muda alguma coisa](#fase-2-um-formulário-que-muda-alguma-coisa)
3. [Fase 3: O segredo, fora do código](#fase-3-o-segredo-fora-do-código)
4. [Fase 4: O middleware e as suas opções](#fase-4-o-middleware-e-as-suas-opções)
5. [Fase 5: O que o middleware faz a cada pedido HTTP](#fase-5-o-que-o-middleware-faz-a-cada-pedido-http)
6. [Fase 6: A partida no menu, com o res.locals](#fase-6-a-partida-no-menu-com-o-reslocals)
7. [Fase 7: Cookies: o browser guarda e devolve](#fase-7-cookies-o-browser-guarda-e-devolve)
8. [Fase 8: Os atributos do cookie](#fase-8-os-atributos-do-cookie)
9. [Fase 9: O identificador vai assinado](#fase-9-o-identificador-vai-assinado)
10. [Fase 10: O roubo e a fixação de uma sessão](#fase-10-o-roubo-e-a-fixação-de-uma-sessão)
11. [Fase 11: Terminar a sessão](#fase-11-terminar-a-sessão)
12. [Fase 12: Um commit guarda uma fotografia do projeto](#fase-12-um-commit-guarda-uma-fotografia-do-projeto)

## O que precisas

- O projeto do passo 6, com o commit desse passo. Se não o tiveres, copia a pasta `fechado-na-escola-passo-06`, dos exemplos do repositório de Linguagens de Programação ([no GitHub](https://github.com/NunoMACastro/epms-2627-3ig-lp/blob/main/exemplos/acesso-a-dados/fechado-na-escola-passo-06/README.md)), para a tua pasta de trabalho, sem o `README.md`. Faz o `npm install` e o `.env` do "Como correr" dela, sem ligar o jogo. Depois guarda-a no Git: `git init`, `git config user.name "O teu nome"`, `git config user.email "o teu email da escola"`, `git add .` e `git commit -m "Passo 6"`.
- O Node.js 22 ou mais recente, como no passo 6: confirma com `node --version`.
- O teu cluster do Atlas e internet: o jogo só arranca ligado à base de dados.
- Um browser com as ferramentas de programador (F12; no Mac, Cmd+Option+I), que abra janelas anónimas, ou dois browsers diferentes.

## Preparar o projeto

1. Abre a pasta do jogo no Visual Studio Code e, no terminal, confirma que o passo 6 está guardado:

   ```bash
   git status
   git log --oneline
   ```

   O que deves ver: `nothing to commit, working tree clean` (nada para guardar), e o commit do passo 6 no topo da lista. Se o `git status` mostrar ficheiros, faz o commit do passo 6 antes de continuares.

2. Repõe as cenas da história na base de teste, porque os caminhos deste laboratório contam com as onze cenas do seed e com as escolhas delas pela ordem certa. No mesmo terminal, corre:

   ```bash
   npm run seed
   ```

   O que deves ver: `Ligada à base de dados fechado-na-escola-teste`, uma linha com as cenas apagadas e `Inseridas 11 cenas`. Se aparecer `O seed falhou`, vê [O seed ou o jogo não chegam à base de dados](#o-seed-ou-o-jogo-não-chegam-à-base-de-dados).

3. No mesmo terminal, liga o jogo e deixa-o ligado até ao fim:

   ```bash
   npm run dev
   ```

   O que deves ver: `Ligada à base de dados fechado-na-escola-teste` e `Fechado na escola em http://localhost:3000`. Este é o primeiro terminal, e é nele que aparecem os pedidos e os erros. O jogo reinicia sozinho sempre que guardas um ficheiro `.js` que ele já usa. Uma mudança num `.ejs` vê-se só com recarregar a página.

4. Abre um segundo terminal, para os comandos, no menu "Terminal", com "New Terminal".

5. No browser, numa janela normal, abre as ferramentas de programador no separador "Rede" ("Network", com o browser em inglês). Confirma que "Disable cache" (desativar a cache) está marcado, como nos passos anteriores.

6. O jogo ganha agora o seu aspeto, numa folha de estilos que não precisas de escrever. Na raiz do jogo, ao lado da pasta `views`, cria a pasta `public` e, dentro dela, o ficheiro `estilos.css`. Abre no GitHub o [estilos.css do exemplo do passo 7](../../exemplos/aplicacoes-em-browser/fechado-na-escola-passo-07/public/estilos.css) e carrega no botão "Raw", por cima do código, que mostra só o texto. Copia-o todo (Ctrl+A e Ctrl+C; no Mac, Cmd+A e Cmd+C), cola-o no teu `estilos.css` e guarda.

7. No `src/server.js`, a seguir à linha `app.set("view engine", "ejs");`, deixa uma linha em branco e acrescenta:

   ```js
   // Os ficheiros que vão tal como estão para o browser, como o estilos.css,
   // ficam na pasta public. Um pedido a /estilos.css recebe public/estilos.css.
   // Fica antes do registo: estes pedidos têm resposta aqui, e não enchem o terminal.
   app.use(express.static("public"));
   ```

   Guarda e confirma que o jogo reiniciou. No browser, abre `http://localhost:3000/estilos.css`. O que deves ver: o texto da folha de estilos, que começa por `/* public/estilos.css: o aspeto de Fechado na escola.` Se aparecer "Página não encontrada", vê [A página aparece sem o aspeto do jogo](#a-página-aparece-sem-o-aspeto-do-jogo).

8. Substitui o conteúdo do `views/partials/cabecalho.ejs` por este, que liga a folha de estilos, põe o nome do jogo no menu e abre a folha de caderno onde fica cada página:

   ```ejs
   <%# O início de todas as páginas do jogo. Usa o titulo da página que o inclui. %>
   <!doctype html>
   <html lang="pt">
     <head>
       <meta charset="utf-8">
       <%# Sem esta linha, o telemóvel desenha a página como num ecrã largo e encolhe-a. %>
       <meta name="viewport" content="width=device-width, initial-scale=1">
       <title><%= titulo %> | Fechado na escola</title>
       <%# O aspeto do jogo está no public/estilos.css, que o servidor envia tal como
           está. As classes das páginas, como escolhas e percurso, são as que ele usa. %>
       <link rel="stylesheet" href="/estilos.css">
     </head>
     <body>
       <nav>
         <span class="nome-do-jogo">Fechado na escola</span>
         <a href="/">Início</a>
         <a href="/cenas/nova">Nova cena</a>
       </nav>
       <%# A folha de caderno, onde fica cada página. O rodapé fecha-a. %>
       <main>
         <h1><%= titulo %></h1>
   ```

   E o do `views/partials/rodape.ejs` por este. O rodapé deixa de ter texto: só fecha a folha.

   ```ejs
   <%# O fim de todas as páginas do jogo: fecha a folha, que o cabeçalho abriu. %>
       </main>
     </body>
   </html>
   ```

   Guarda os dois ficheiros.

9. A página inicial passa a abrir com a pergunta do jogo. No `src/controllers/paginas.controller.js`, na `mostrarInicio`, substitui `res.render("inicio", { titulo: "Início" });` por:

   ```js
     res.render("inicio", { titulo: "Consegues sair sem que ninguém dê por ti?" });
   ```

   Substitui o conteúdo do `views/inicio.ejs` por este, sem a pergunta, que passou a título:

   ```ejs
   <%# A página inicial do jogo, com a ligação para a primeira cena. %>
   <%- include("partials/cabecalho") %>
       <p>Adormeceste a estudar na biblioteca, e a escola fechou contigo lá dentro.</p>
       <p><a href="/cenas/inicio" class="botao">Começar</a></p>
   <%- include("partials/rodape") %>
   ```

   E no `views/erro.ejs`, substitui `<p><a href="/">Voltar ao início</a></p>` por:

   ```ejs
       <p><a href="/" class="botao">Voltar ao início</a></p>
   ```

   A classe `botao` dá às duas ligações o desenho de um botão. Guarda os três ficheiros: o jogo reinicia, por causa do controller.

10. No `views/cena.ejs`, três elementos ganham as classes que a folha de estilos usa:

    - `<p><%= cena.texto %></p>` passa a `<p class="texto-da-cena"><%= cena.texto %></p>`;
    - `<p>A partida acabou.</p>` passa a `<p class="fim">A partida acabou.</p>`;
    - nas escolhas, o `<ol>` passa a `<ol class="escolhas">`.

    Guarda.

11. No `views/cena-nova.ejs`, o aviso e duas etiquetas mudam. Substitui `<p><strong>A cena não foi criada. Corrige os campos assinalados.</strong></p>` por:

    ```ejs
          <p class="aviso">A cena não foi criada. Corrige os campos assinalados.</p>
    ```

    Na etiqueta do código, substitui a linha `<label for="codigo">Código da cena, como sala-13` por estas duas, com a ajuda por baixo do nome do campo:

    ```ejs
            <label for="codigo">Código da cena
              <span class="ajuda">Curto e sem espaços, como sala-13. Fica no endereço da cena.</span>
    ```

    E na etiqueta da escolha, troca `Texto da escolha` por `O que o jogador pode fazer`. Guarda.

12. Abre `http://localhost:3000/`. O que deves ver: o nome do jogo e o menu numa mesa escura, e a página numa folha de caderno quadriculado. O título é a pergunta "Consegues sair sem que ninguém dê por ti?", com o botão azul "Começar" por baixo. Carrega em "Começar": o texto da cena na folha, e as duas escolhas em caixas de contorno azul, numeradas a vermelho na margem. Carrega em "Nova cena", no menu: por baixo de "Código da cena", a ajuda em itálico.

    No separador "Rede", cada página traz agora dois pedidos: o da página e o do `estilos.css`. Ao contrário do `include`, que junta os bocados no servidor, o `<link>` do cabeçalho faz o browser pedir a folha à parte. Rever: [Uma página são muitos pedidos](../01-do-pedido-a-resposta.md#uma-página-são-muitos-pedidos). Se a página aparecer com a letra e as cores do browser, vê [A página aparece sem o aspeto do jogo](#a-página-aparece-sem-o-aspeto-do-jogo).

Se continuas o laboratório numa aula seguinte, repete os passos 3 a 5 e retoma no passo ou na fase em que paraste. As partidas não passam de uma aula para a outra: a partir da fase 5, o jogo guarda-as na memória e perde-as quando para. Se a fase onde retomas fala de uma partida que já não tens, faz outra, com as escolhas que o texto diz.

## Fase 1: O HTTP não se lembra de nada

Fazes a lista "Por onde passaste" na página de cada cena, com a primeira ideia que costuma aparecer: o percurso numa variável do servidor. Depois vês, com duas janelas, porque é que essa ideia não serve. Rever: [O HTTP não se lembra de nada](../06-cookies-e-sessoes.md#o-http-não-se-lembra-de-nada).

1. No `src/controllers/paginas.controller.js`, a seguir à linha do `import`, deixa uma linha em branco e acrescenta a variável do percurso:

   ```js
   // A tentativa ingénua, só por agora: o percurso da partida numa variável do
   // servidor. É criada uma vez, quando o jogo arranca, e é a mesma em todos os pedidos.
   let percurso = [];
   ```

   O percurso é a lista dos códigos das cenas por onde o jogador passou, pela ordem.

2. Na `mostrarCena`, a última linha passa a dar o percurso à página. Substitui `res.render("cena", { titulo: cena.titulo, cena: cena });` por:

   ```js
     res.render("cena", { titulo: cena.titulo, cena: cena, percurso: percurso });
   ```

   E por cima da função, o comentário passa a ser este:

   ```js
   /** GET /cenas/:codigo: a página de uma cena, com o percurso da partida. */
   ```

3. Na `fazerEscolha`, substitui a última linha, `res.render("cena", { titulo: seguinte.titulo, cena: seguinte });`, por estas, que juntam a cena seguinte ao percurso:

   ```js
     // A primeira escolha começa o percurso na cena onde foi feita.
     if (percurso.length === 0) {
       percurso.push(cena.codigo);
     }
     percurso.push(seguinte.codigo);
     res.render("cena", { titulo: seguinte.titulo, cena: seguinte, percurso: percurso });
   ```

   Da primeira vez, o percurso está vazio, e o `if` põe lá a cena onde fizeste a escolha, para a lista começar onde a partida começou. Guarda e confirma que o jogo reiniciou.

4. No `views/cena.ejs`, o comentário do topo passa a dizer que a página recebe também o percurso:

   ```ejs
   <%# A página de uma cena. Recebe o titulo, a cena, com o texto e as escolhas,
       e o percurso da partida, com os códigos das cenas por onde o jogador passou. %>
   ```

   E entre o `<% } %>` que fecha o `if` da cena final e a linha do `include` do rodapé, acrescenta a lista:

   ```ejs
       <% if (percurso.length > 0) { %>
         <h2>Por onde passaste</h2>
         <ol class="percurso">
           <% for (const codigo of percurso) { %>
             <li><%= codigo %></li>
           <% } %>
         </ol>
       <% } %>
   ```

   Sem percurso, a página não mostra a lista nem o título. A classe `percurso` desenha a lista como um caminho a lápis. Guarda.

5. Abre `http://localhost:3000/`, carrega em "Começar" e depois em "Sair para o corredor" e em "Subir as escadas". O que deves ver: a página "O primeiro andar" e, por baixo das escolhas, "Por onde passaste", com `inicio`, `corredor` e `escadas`. Se aparecer `{"erro":"Erro interno do servidor"}`, vê [percurso is not defined ou cenaAtual is not defined](#percurso-is-not-defined-ou-cenaatual-is-not-defined).

6. Abre uma janela anónima: no Chrome, com Ctrl+Shift+N; no Firefox, onde se chama janela privada, com Ctrl+Shift+P; no Mac, com Cmd em vez de Ctrl. Se o teu browser não abrir janelas anónimas, usa outro browser. Nela, abre o endereço `http://localhost:3000/cenas/inicio`. Antes de olhares para o fundo da página, prevê: a janela anónima ainda não fez nenhuma escolha. Mostra "Por onde passaste"?

   O que deves ver: "Por onde passaste", com `inicio`, `corredor` e `escadas`: o percurso da janela normal. A variável `percurso` é uma só, no servidor, e é a mesma para todos os pedidos, de todos os browsers.

7. Na janela anónima, carrega em "Procurar um carregador atrás do balcão". Depois volta à janela normal e carrega em "Início", no menu, e em "Começar". O que deves ver: na página "A biblioteca às escuras", da janela normal, o percurso tem agora `inicio`, `corredor`, `escadas` e `carregador`. A janela normal nunca esteve atrás do balcão. As duas janelas estão a escrever na mesma lista.

### Paragem 1

A página de cada cena mostra "Por onde passaste". Mas o percurso é um só para todos: a janela anónima vê o da janela normal, e junta-lhe as suas escolhas.

Pensa antes de continuares: o que é que o servidor precisava de saber, em cada pedido, para guardar um percurso separado para cada janela? A resposta: de que browser vem o pedido. Só pelo HTTP não sabe: cada pedido chega sozinho, sem nada que o ligue aos anteriores. É para isso que servem os cookies e as sessões, que o jogo ganha nas fases 3 a 5.

## Fase 2: Um formulário que muda alguma coisa

Recarregar a página depois de uma escolha faz outra vez a escolha, porque cada escolha é uma ligação, e uma ligação faz um `GET`. Uma escolha passa a mudar a partida, e por isso passa a ser um `POST`, num pequeno formulário, com um redirecionamento 303 no fim, como o formulário da cena nova. Rever: [Um formulário que muda alguma coisa](../05-formularios-e-validacao.md#um-formulário-que-muda-alguma-coisa) e [Quando corre bem: redirecionar](../05-formularios-e-validacao.md#quando-corre-bem-redirecionar).

1. Na janela normal, carrega em "Sair para o corredor" e depois recarrega a página, com o botão de recarregar do browser (ou F5; no Mac, Cmd+R). O que deves ver: na barra de endereço, `/cenas/inicio/escolhas/1`, e no percurso o `corredor` duas vezes seguidas. Recarregar repetiu o pedido da escolha, e a escolha juntou outra vez o corredor. Um `GET` está a mudar a partida.

2. No `views/cena.ejs`, substitui o comentário e a lista das escolhas, do `<%# O i é a posição` até ao primeiro `</ol>`, o da lista das escolhas, por esta versão, com um formulário por escolha:

   ```ejs
         <%# Cada escolha é um botão num formulário com POST, porque muda a partida.
             O i é a posição da escolha na lista, a contar do 0. O jogador conta as
             escolhas a partir do 1, e por isso o caminho leva i + 1. %>
         <ol class="escolhas">
           <% for (let i = 0; i < cena.escolhas.length; i++) { %>
             <li>
               <form method="post" action="/cenas/<%= cena.codigo %>/escolhas/<%= i + 1 %>">
                 <button type="submit"><%= cena.escolhas[i].texto %></button>
               </form>
             </li>
           <% } %>
         </ol>
   ```

   O caminho é o mesmo das ligações, mas agora vai num `<form>` com `method="post"`. O formulário não tem campos: o botão envia só o caminho, que já diz a cena e a escolha. Guarda.

3. No `src/rotas/paginas.rotas.js`, substitui a linha `router.get("/cenas/:codigo/escolhas/:numero", fazerEscolha);` por:

   ```js
   // Fazer uma escolha muda a partida, e por isso é um POST. Na API, o mesmo
   // caminho é um GET, porque lá a escolha só mostra a cena seguinte.
   router.post("/cenas/:codigo/escolhas/:numero", fazerEscolha);
   ```

4. No `paginas.controller.js`, na `fazerEscolha`, substitui a última linha, a do `res.render`, por:

   ```js
     // Redirecionamento 303: o browser faz um GET à página da cena seguinte.
     // Recarregar essa página já não volta a fazer a escolha.
     res.redirect(303, `/cenas/${seguinte.codigo}`);
   ```

   Por cima da função, o comentário fica assim:

   ```js
   /** POST /cenas/:codigo/escolhas/:numero: faz a escolha, junta a cena seguinte ao percurso e leva o browser até ela. */
   ```

   Guarda os dois ficheiros e confirma que o jogo reiniciou. Ao reiniciar, a variável `percurso` voltou a ser criada, vazia.

5. Na janela normal, abre `http://localhost:3000/` e carrega em "Começar". No separador "Rede", marca a opção que mantém a lista entre páginas, "Preserve log" ("Manter registo"), no topo do separador. Depois carrega em "Sair para o corredor".

   O que deves ver: a página "O corredor do rés-do-chão", com o endereço `/cenas/corredor` na barra. No separador "Rede", a escolha deu dois pedidos, além do `estilos.css`. Primeiro, o `1`, com o método `POST` e o código 303; logo a seguir, o `corredor`, com o método `GET` e o código 200. Clica no `1` e, em "Headers", procura em "Response Headers" (cabeçalhos da resposta) a linha `Location`: diz `/cenas/corredor`. Se a escolha der "Página não encontrada", vê [Uma escolha dá "Página não encontrada"](#uma-escolha-dá-página-não-encontrada).

6. Antes de recarregares a página, prevê: o percurso fica com o corredor duas vezes, como no início da fase? Depois recarrega.

   O que deves ver: o mesmo percurso, `inicio` e `corredor`, e no separador "Rede" só os pedidos de uma página: o `GET` a `corredor` e o do `estilos.css`. A página no ecrã é a resposta a um `GET`, e recarregá-la só volta a pedir a página.

7. Abre o endereço da escolha antiga, `http://localhost:3000/cenas/corredor/escolhas/1`. O que deves ver: a página "Página não encontrada", com o código 404. Já não há nenhuma rota `GET` para este caminho, e quem responde é o middleware final. Depois abre `http://localhost:3000/api/cenas/corredor/escolhas/1`. O que deves ver: a cena da secretaria em JSON, como no passo 2. A API não mudou.

### Paragem 2

Cada escolha é um `POST`, com um redirecionamento 303 para a página da cena seguinte, e recarregar já não repete a escolha. A API responde como antes.

Pensa antes de continuares: porque é que o `GET /api/cenas/corredor/escolhas/1` pode continuar a ser um `GET`, e o das páginas não? A resposta: na API, a escolha só mostra a cena seguinte, sem mudar nada no servidor, e pedir duas vezes dá duas vezes a mesma resposta. Nas páginas, a escolha junta uma cena ao percurso: muda o que está guardado, e quem muda é o `POST`.

## Fase 3: O segredo, fora do código

Instalas o `express-session`, o middleware das sessões, e dás ao jogo o segredo que assina os cookies. O segredo fica no `.env`, como a cadeia de ligação ao Atlas, e o jogo recusa-se a arrancar sem ele. Rever: [A sessão com o express-session](../06-cookies-e-sessoes.md#a-sessão-com-o-express-session) e [O segredo, fora do código](../06-cookies-e-sessoes.md#o-segredo-fora-do-código).

1. No segundo terminal, instala o `express-session`, com a versão do guia:

   ```bash
   npm install express-session@1.19.0
   ```

   O que deves ver: uma linha que começa por `added`, com o número de pacotes que o npm juntou, e nenhum `ERR!`. No `package.json`, em `dependencies`, aparece a linha `"express-session": "^1.19.0"`.

2. No `src/server.js`, a seguir à linha `import express from "express";`, acrescenta:

   ```js
   import session from "express-session";
   ```

3. No `server.js`, logo a seguir à linha `const PORTA = process.env.PORT || 3000;`, deixa uma linha em branco e acrescenta:

   ```js
   // O segredo que assina o cookie da sessão vem do ficheiro .env, como a cadeia
   // de ligação, e nunca está escrito no código. Sem ele, o jogo não arranca.
   const SEGREDO = process.env.SESSION_SECRET;
   if (!SEGREDO) {
     console.error("Falta o SESSION_SECRET no ficheiro .env. Escreve lá um segredo, como diz o .env.example.");
     process.exit(1);
   }
   ```

   Guarda. O que deves ver: no primeiro terminal, `Falta o SESSION_SECRET no ficheiro .env. Escreve lá um segredo, como diz o .env.example.` e, por baixo, `Failed running 'src/server.js'`. O teu `.env` ainda não tem o segredo, e o `process.exit(1)` terminou o jogo logo ali, com uma mensagem que diz o que fazer. É melhor do que um jogo que arranca e depois falha em todos os pedidos.

4. No `.env.example`, no fim, deixa uma linha em branco e acrescenta:

   ```text
   # O segredo que assina o cookie da sessão. Escreve no teu .env um texto longo
   # e aleatório, e nunca o ponhas no Git nem no código.
   SESSION_SECRET=
   ```

   O `.env.example` vai para o Git, e por isso diz só o nome da variável, sem o valor.

5. No segundo terminal, pede ao Node um texto longo e aleatório:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   O que deves ver: uma linha com 64 letras e algarismos, diferente da do teu colega. No `.env`, no fim, acrescenta a linha `SESSION_SECRET=` e cola o texto logo a seguir ao `=`, sem espaços nem aspas. Guarda.

6. No primeiro terminal, para o jogo com Ctrl+C e liga-o outra vez com `npm run dev`, para teres a certeza de que ele leu o `.env` com o segredo. O que deves ver: `Ligada à base de dados fechado-na-escola-teste` e `Fechado na escola em http://localhost:3000`. Se a mensagem do segredo continuar, vê [Falta o SESSION_SECRET no ficheiro .env](#falta-o-session_secret-no-ficheiro-env).

### Paragem 3

O `express-session` está instalado, e o jogo arranca com o segredo do `.env`. Sem o segredo, não arranca, e diz porquê.

Pensa antes de continuares: o `server.js` corre no servidor, e nenhum browser o vê. Porque é que o segredo não pode ficar escrito lá? A resposta: o `server.js` vai para o Git, com o resto do código, e qualquer pessoa com acesso ao repositório ficava a saber o segredo. Com ele, podia assinar os identificadores que quisesse, e o jogo aceitava-os. O `.env` fica no teu computador, porque o `.gitignore` o deixa de fora.

## Fase 4: O middleware e as suas opções

Ativas o middleware das sessões, com as opções do guia, cada uma com a razão num comentário. Por agora, nenhuma rota guarda nada na sessão, e o jogo continua a usar a variável da fase 1. Rever: [O middleware e as suas opções](../06-cookies-e-sessoes.md#o-middleware-e-as-suas-opções).

1. No `server.js`, logo a seguir à linha `app.use(express.urlencoded({ extended: false }));`, deixa uma linha em branco e acrescenta:

   ```js
   // Middleware das sessões: lê o cookie de cada pedido, encontra a sessão desse
   // browser e põe-na em req.session. Fica antes das rotas, que vão usar o que ele
   // prepara.
   app.use(session({
     secret: SEGREDO, // assina o cookie: o jogo só aceita identificadores que ele próprio deu
     name: "fechado.sid", // o nome do cookie no browser
     resave: false, // não volta a guardar uma sessão que não mudou
     saveUninitialized: false, // não guarda a sessão, nem manda cookie, a quem ainda não guardou nada
     cookie: {
       httpOnly: true, // o JavaScript das páginas não consegue ler o cookie
       sameSite: "lax", // o cookie não vai nos pedidos POST que outros sites façam ao jogo
       secure: false, // com HTTPS seria true; em http://localhost tem de ser false
       maxAge: 30 * 60 * 1000, // 30 minutos, em milissegundos, contados da última mudança
     },
   }));
   ```

   São as opções do catálogo do guia, com o nome `fechado.sid` no lugar de `catalogo.sid`. É um nome do jogo, e não o `connect.sid`, que diria a quem olha que o servidor usa o `express-session`. O middleware fica antes das rotas da API e das páginas, porque os middleware correm pela ordem do ficheiro. Guarda e confirma que o jogo reiniciou.

2. Na janela normal, abre `http://localhost:3000/`, carrega em "Começar" e em "Sair para o corredor". Antes de olhares para o separador "Rede", prevê: com o middleware das sessões ligado, a resposta à escolha manda um cookie ao browser?

   O que deves ver: o jogo funciona como na fase 2, com o percurso `inicio` e `corredor`. No separador "Rede", clica no pedido `1`, o `POST` da escolha, e em "Response Headers" procura uma linha `Set-Cookie`: não há. A escolha mudou a variável `percurso`, e não a sessão. Com o `saveUninitialized: false`, uma sessão onde não se guardou nada não é guardada, e o browser não recebe cookie nenhum.

### Paragem 4

O middleware das sessões está ativo, antes das rotas, mas ainda nenhum browser recebeu um cookie, porque nada foi guardado na sessão.

Pensa antes de continuares: se o `app.use(session(...))` ficasse a seguir ao `app.use("/", paginasRotas)`, o que acontecia? A resposta: as rotas das páginas respondiam antes de o pedido chegar ao middleware das sessões, e nunca encontravam o `req.session`. Na fase seguinte, quando o controller o usar, cada página de uma cena dava erro. O middleware só prepara os pedidos que passam por ele antes de chegarem às rotas.

## Fase 5: O que o middleware faz a cada pedido HTTP

O percurso sai da variável do servidor e passa para a sessão de cada browser, em `req.session.percurso`. Vês as duas janelas com partidas separadas, e vês o que acontece às sessões quando o jogo reinicia. Rever: [O pedido fica no servidor, e o cookie só leva o número](../06-cookies-e-sessoes.md#o-pedido-fica-no-servidor-e-o-cookie-só-leva-o-número), [O que o middleware faz a cada pedido HTTP](../06-cookies-e-sessoes.md#o-que-o-middleware-faz-a-cada-pedido-http) e [Onde ficam as sessões](../06-cookies-e-sessoes.md#onde-ficam-as-sessões).

1. No `paginas.controller.js`, apaga as três linhas da variável da fase 1: os dois comentários da tentativa ingénua e o `let percurso = [];`, com a linha em branco que tinham a seguir.

2. Na `mostrarCena`, substitui a última linha, a do `res.render`, por estas:

   ```js
     // Sem partida, ainda não há percurso, e a página recebe uma lista vazia.
     const percurso = req.session.percurso || [];
     res.render("cena", { titulo: cena.titulo, cena: cena, percurso: percurso });
   ```

   O `req.session.percurso || []` dá o percurso da sessão deste browser, ou uma lista vazia se ainda não houver partida, como o `req.session.pedido || []` do guia.

3. Na `fazerEscolha`, substitui o comentário, o `if` e o `push` da fase 1, as cinco linhas antes do comentário do redirecionamento, por estas:

   ```js
     // Da primeira vez, a sessão ainda não tem percurso: começa na cena onde se
     // fez a escolha. Sem este if, o push dava erro, com o percurso undefined.
     if (!req.session.percurso) {
       req.session.percurso = [cena.codigo];
     }
     req.session.percurso.push(seguinte.codigo);
   ```

   É neste `if` e neste `push` que a sessão deixa de estar vazia. No fim da resposta, o middleware guarda-a e manda o cookie ao browser.

4. No topo do `paginas.controller.js`, substitui as três linhas de comentário por estas cinco, que dizem também onde fica a sessão:

   ```js
   // src/controllers/paginas.controller.js: a ponte entre o HTTP e as páginas do jogo.
   // Lê e verifica o que vem no pedido, pede as cenas ao mesmo service da API e
   // responde com uma página, construída a partir de um modelo da pasta views.
   // É também a única camada que mexe na sessão, onde fica o percurso da partida:
   // a sessão é do HTTP, e o service não sabe nada de HTTP.
   ```

   Guarda e confirma que o jogo reiniciou.

5. Na janela normal, abre `http://localhost:3000/`, carrega em "Começar" e depois em "Sair para o corredor" e em "Subir as escadas". O que deves ver: o percurso `inicio`, `corredor` e `escadas`, como na fase 1. Se uma escolha der `{"erro":"Erro interno do servidor"}`, vê [percurso is not defined ou cenaAtual is not defined](#percurso-is-not-defined-ou-cenaatual-is-not-defined) e [Cannot read properties of undefined (reading 'push')](#cannot-read-properties-of-undefined-reading-push).

6. Na janela anónima, abre `http://localhost:3000/cenas/inicio`. Prevê o que aparece no fundo da página, antes de olhares.

   O que deves ver: a página "A biblioteca às escuras", sem "Por onde passaste". A janela anónima tem os seus próprios cookies, e para o servidor é outro browser, sem partida. Carrega em "Procurar um carregador atrás do balcão": o percurso da anónima é `inicio` e `carregador`. Volta à janela normal e recarrega a página do primeiro andar: o percurso continua `inicio`, `corredor` e `escadas`. Cada browser tem a sua sessão.

7. No `src/server.js`, o comentário do topo passa a falar da sessão. Substitui as três linhas que começam em `// Cria a aplicação Express` por estas quatro:

   ```js
   // Cria a aplicação Express, monta as rotas da API e as das páginas, com a sessão
   // que guarda a partida de cada browser, liga-se à base de dados e só depois à
   // porta. As regras e as consultas estão nas camadas, e os erros dos pedidos à
   // API acabam no middleware de erros, no fim deste ficheiro.
   ```

   Guarda e confirma que o jogo reiniciou. Depois recarrega a página da janela normal e a da anónima. O que deves ver: nenhuma das duas tem "Por onde passaste". As sessões estavam no `MemoryStore`, na memória do jogo, e desapareceram quando ele reiniciou. Os browsers continuam a enviar os cookies, mas o servidor já não tem nada com aqueles identificadores.

### Paragem 5

Cada browser tem a sua partida, guardada numa sessão no servidor: a janela normal e a anónima jogam sem se misturarem. Quando o jogo reinicia, as partidas desaparecem.

As duas funções da escolha, no `src/controllers/paginas.controller.js`, como devem estar agora:

```js
/** GET /cenas/:codigo: a página de uma cena, com o percurso da partida. */
export async function mostrarCena(req, res) {
  const codigo = req.params.codigo;
  const cena = await obterCena(codigo);
  if (cena === null) {
    res.status(404).render("erro", {
      titulo: "Cena não encontrada",
      mensagem: `Não existe a cena ${codigo}.`,
    });
    return;
  }
  // Sem partida, ainda não há percurso, e a página recebe uma lista vazia.
  const percurso = req.session.percurso || [];
  res.render("cena", { titulo: cena.titulo, cena: cena, percurso: percurso });
}

/** POST /cenas/:codigo/escolhas/:numero: faz a escolha, junta a cena seguinte ao percurso e leva o browser até ela. */
export async function fazerEscolha(req, res) {
  const codigo = req.params.codigo;
  const numero = Number(req.params.numero); // chega como texto, "2", e passa a número
  if (!Number.isInteger(numero) || numero < 1) {
    res.status(400).render("erro", {
      titulo: "Pedido inválido",
      mensagem: "O número da escolha tem de ser um número inteiro maior do que 0.",
    });
    return;
  }
  const cena = await obterCena(codigo);
  if (cena === null) {
    res.status(404).render("erro", {
      titulo: "Cena não encontrada",
      mensagem: `Não existe a cena ${codigo}.`,
    });
    return;
  }
  const seguinte = await cenaSeguinte(cena, numero);
  if (seguinte === null) {
    res.status(404).render("erro", {
      titulo: "Escolha não encontrada",
      mensagem: `A cena ${codigo} não tem a escolha ${numero}.`,
    });
    return;
  }
  // Da primeira vez, a sessão ainda não tem percurso: começa na cena onde se
  // fez a escolha. Sem este if, o push dava erro, com o percurso undefined.
  if (!req.session.percurso) {
    req.session.percurso = [cena.codigo];
  }
  req.session.percurso.push(seguinte.codigo);
  // Redirecionamento 303: o browser faz um GET à página da cena seguinte.
  // Recarregar essa página já não volta a fazer a escolha.
  res.redirect(303, `/cenas/${seguinte.codigo}`);
}
```

Pensa antes de continuares: abres o jogo em duas janelas normais do mesmo browser, ou em dois separadores. Têm partidas separadas? A resposta: não. As janelas normais do mesmo browser partilham os cookies, e por isso a sessão: são a mesma partida. Uma página só mostra uma escolha feita na outra quando a recarregas, porque a página foi gerada antes dessa escolha. Para teres duas partidas no mesmo computador, usa uma janela normal e uma anónima, ou dois browsers.

## Fase 6: A partida no menu, com o res.locals

O menu ganha a ligação "Continuar a partida", que leva à cena onde o jogador está, a última do percurso. Como todas as páginas têm o menu, um middleware põe essa cena no `res.locals`, como o número do pedido no catálogo do guia. Rever: [Passo 3: o pedido no menu](../06-cookies-e-sessoes.md#passo-3-o-pedido-no-menu).

1. No `server.js`, logo a seguir ao `app.use(session({ ... }));`, deixa uma linha em branco e acrescenta:

   ```js
   // Para todas as páginas: a cena onde o jogador está, que é a última do percurso
   // da partida, ou null se ainda não há partida. O res.locals põe o valor à
   // disposição de todos os modelos, incluindo o cabeçalho.
   app.use((req, res, next) => {
     const percurso = req.session.percurso;
     if (percurso) {
       res.locals.cenaAtual = percurso[percurso.length - 1];
     } else {
       res.locals.cenaAtual = null;
     }
     next();
   });
   ```

   O último elemento de um array está na posição `length - 1`, porque as posições contam a partir do 0. O middleware fica a seguir ao das sessões, porque lê o `req.session`, e antes das rotas, porque os modelos das páginas usam o valor. Guarda e confirma que o jogo reiniciou.

2. No `views/partials/cabecalho.ejs`, o comentário do topo passa a ser este:

   ```ejs
   <%# O início de todas as páginas do jogo. Usa o titulo da página que o inclui
       e a cenaAtual, que o res.locals dá a todos os modelos. %>
   ```

   E no `<nav>`, a seguir à ligação "Nova cena", acrescenta:

   ```ejs
         <%# Só com uma partida em curso: leva à última cena do percurso. %>
         <% if (cenaAtual) { %>
           <a href="/cenas/<%= cenaAtual %>">Continuar a partida</a>
         <% } %>
   ```

   Guarda.

3. Na janela normal, abre `http://localhost:3000/`. O que deves ver: o menu só com as ligações "Início" e "Nova cena". O jogo reiniciou quando guardaste o `server.js`, e esta janela já não tem partida. Se aparecer `{"erro":"Erro interno do servidor"}`, vê [Todas as páginas dão um erro interno](#todas-as-páginas-dão-um-erro-interno-com-cannot-read-properties-of-undefined-reading-percurso) e [percurso is not defined ou cenaAtual is not defined](#percurso-is-not-defined-ou-cenaatual-is-not-defined).

4. Carrega em "Começar", "Sair para o corredor" e "Entrar na secretaria". Depois carrega em "Início", no menu. O que deves ver: a página inicial, com "Continuar a partida" no menu. Carrega nessa ligação: estás outra vez na secretaria, com o percurso `inicio`, `corredor` e `secretaria`. Na janela anónima, abre `http://localhost:3000/`: o menu não tem "Continuar a partida", porque essa janela não tem partida.

### Paragem 6

O menu de todas as páginas mostra "Continuar a partida" só a quem tem uma partida, e a ligação leva à última cena do percurso.

O ficheiro `src/server.js`, da linha `const PORTA` até ao router das páginas, como deve estar agora:

```js
const PORTA = process.env.PORT || 3000;

// O segredo que assina o cookie da sessão vem do ficheiro .env, como a cadeia
// de ligação, e nunca está escrito no código. Sem ele, o jogo não arranca.
const SEGREDO = process.env.SESSION_SECRET;
if (!SEGREDO) {
  console.error("Falta o SESSION_SECRET no ficheiro .env. Escreve lá um segredo, como diz o .env.example.");
  process.exit(1);
}

// O motor dos modelos das páginas. O Express procura os modelos na pasta
// views da pasta de onde arrancas o servidor, que é a raiz do projeto.
app.set("view engine", "ejs");

// Os ficheiros que vão tal como estão para o browser, como o estilos.css,
// ficam na pasta public. Um pedido a /estilos.css recebe public/estilos.css.
// Fica antes do registo: estes pedidos têm resposta aqui, e não enchem o terminal.
app.use(express.static("public"));

// Middleware de registo: escreve no terminal cada pedido que chega,
// e passa-o à frente. Está antes das rotas, para ver todos os pedidos.
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Lê o corpo dos pedidos que chegam em JSON e põe-no em req.body, já como
// objeto. Sem esta linha, o req.body ficava undefined em todos os pedidos.
// Fica depois do registo, para o terminal mostrar também os pedidos cujo
// corpo não se consegue ler.
app.use(express.json());

// Lê o corpo dos formulários das páginas, que chegam em urlencoded, e põe-no
// em req.body. O express.json() só lê os pedidos em JSON, que são os da API.
app.use(express.urlencoded({ extended: false }));

// Middleware das sessões: lê o cookie de cada pedido, encontra a sessão desse
// browser e põe-na em req.session. Fica antes das rotas, que vão usar o que ele
// prepara.
app.use(session({
  secret: SEGREDO, // assina o cookie: o jogo só aceita identificadores que ele próprio deu
  name: "fechado.sid", // o nome do cookie no browser
  resave: false, // não volta a guardar uma sessão que não mudou
  saveUninitialized: false, // não guarda a sessão, nem manda cookie, a quem ainda não guardou nada
  cookie: {
    httpOnly: true, // o JavaScript das páginas não consegue ler o cookie
    sameSite: "lax", // o cookie não vai nos pedidos POST que outros sites façam ao jogo
    secure: false, // com HTTPS seria true; em http://localhost tem de ser false
    maxAge: 30 * 60 * 1000, // 30 minutos, em milissegundos, contados da última mudança
  },
}));

// Para todas as páginas: a cena onde o jogador está, que é a última do percurso
// da partida, ou null se ainda não há partida. O res.locals põe o valor à
// disposição de todos os modelos, incluindo o cabeçalho.
app.use((req, res, next) => {
  const percurso = req.session.percurso;
  if (percurso) {
    res.locals.cenaAtual = percurso[percurso.length - 1];
  } else {
    res.locals.cenaAtual = null;
  }
  next();
});

// Rota de estado: serve para confirmar que o servidor está ligado e a responder.
app.get("/api/estado", (req, res) => {
  res.json({ estado: "ok", aplicacao: "Fechado na escola" });
});

// Todos os pedidos começados por /api/cenas seguem para o router das cenas.
app.use("/api/cenas", cenasRotas);

// As páginas do jogo: os pedidos que a API não atendeu seguem para o router das páginas.
app.use("/", paginasRotas);
```

Pensa antes de continuares: com a partida na secretaria, um jogador carrega em "Início", em "Começar" e em "Procurar um carregador atrás do balcão". O que fica no percurso, e o que está errado nele? A resposta: o percurso passa a `inicio`, `corredor`, `secretaria` e `carregador`. É como se o jogador tivesse ido da secretaria para trás do balcão, mas da secretaria só se volta ao corredor: a escolha é da biblioteca. O jogo aceita uma escolha de uma cena onde o jogador não está, e junta a cena seguinte ao percurso. O servidor ainda não confere se a escolha é da cena onde estás.

## Fase 7: Cookies: o browser guarda e devolve

Vês, no separador "Rede", o cookie a nascer numa resposta e a voltar em todos os pedidos seguintes. Fazes tudo numa janela anónima nova, que começa sem cookies. Rever: [Cookies: o browser guarda e devolve](../06-cookies-e-sessoes.md#cookies-o-browser-guarda-e-devolve).

1. Fecha todas as janelas anónimas: quando a última fecha, o browser apaga os cookies delas. Abre uma janela anónima nova e, nela, as ferramentas de programador no separador "Rede", com "Disable cache" e "Preserve log" marcados. Abre `http://localhost:3000/`.

   O que deves ver: o pedido `localhost`, com o `GET` e o código 200. Clica nele e, em "Headers", confirma que em "Request Headers" (cabeçalhos do pedido) não há nenhuma linha `Cookie`, e em "Response Headers" não há nenhuma linha `Set-Cookie`. É um browser novo, e nada foi guardado na sessão.

2. Carrega em "Começar" e em "Sair para o corredor". Clica no pedido `1`, o `POST` da escolha, e procura em "Response Headers" a linha `Set-Cookie`.

   O que deves ver: uma linha como `Set-Cookie: fechado.sid=s%3A...; Path=/; Expires=...; HttpOnly; SameSite=Lax`, com um valor comprido no lugar dos pontos. A escolha guardou o percurso na sessão, e o servidor pediu ao browser que guardasse o cookie. Depois clica no pedido `corredor`, o `GET` que veio a seguir, e procura em "Request Headers" a linha `Cookie`. Tem só `fechado.sid=` e o mesmo valor, sem o `Path`, o `Expires` e o resto.

3. Antes de carregares em "Início", prevê: o pedido da página inicial leva o cookie? Depois carrega e clica no novo pedido `localhost`.

   O que deves ver: em "Request Headers", a linha `Cookie`, com o mesmo valor. A partir do `Set-Cookie`, o browser envia o cookie em todos os pedidos a este servidor, também nos das páginas que não usam a partida. É assim que o servidor reconhece o browser em cada pedido.

### Paragem 7

O cookie `fechado.sid` nasce na resposta à primeira escolha, com o `Set-Cookie`, e o browser devolve-o, com o cabeçalho `Cookie`, em todos os pedidos seguintes.

Pensa antes de continuares: no `Set-Cookie` vêm o `Expires`, o `HttpOnly` e o `SameSite`, e no `Cookie` não vem nenhum deles. Porquê? A resposta: são regras para o browser, sobre como guardar e enviar o cookie. O browser cumpre-as e não as devolve. Ao servidor só voltam o nome e o valor, que é tudo o que ele precisa para encontrar a sessão.

## Fase 8: Os atributos do cookie

Vês o cookie guardado no browser, com uma coluna para cada atributo, e confirmas que o JavaScript das páginas não o consegue ler. Rever: [Os atributos do cookie](../06-cookies-e-sessoes.md#os-atributos-do-cookie).

1. Ainda na janela anónima, abre o separador dos cookies: no Chrome, "Application" ("Aplicação"); no Firefox, "Storage" ("Armazenamento"). À esquerda, na secção "Cookies", escolhe `http://localhost:3000`.

   O que deves ver: uma linha com o cookie `fechado.sid`. O valor começa por `s%3A` e é um código, sem `corredor` nem `inicio` em lado nenhum: o percurso está no servidor. A data de expiração é 30 minutos depois da tua última escolha, o `HttpOnly` está assinalado e o `SameSite` diz `Lax`. O `Secure` está por assinalar, porque o jogo corre em `http://localhost`, sem HTTPS.

2. No separador "Console" ("Consola"), escreve `document.cookie` e carrega em Enter. Antes de carregares, prevê o que vai aparecer.

   O que deves ver: `''`, um texto vazio (no Firefox, `""`). O `document.cookie` é a forma de o JavaScript de uma página ler os cookies dela, e o `fechado.sid` não aparece, porque é `HttpOnly`.

### Paragem 8

O cookie `fechado.sid` só leva o identificador da sessão. Expira 30 minutos depois da última escolha, e o JavaScript das páginas não o vê.

Pensa antes de continuares: sem o `httpOnly: true`, o `document.cookie` mostrava o `fechado.sid`. Porque é que isso seria perigoso? A resposta: um script metido numa página do jogo, o ataque que o escaping com `<%=` evita, podia ler o cookie e enviá-lo para outro sítio. Quem o recebesse ficava com a sessão, e com a partida.

## Fase 9: O identificador vai assinado

Mudas uma letra do identificador, no separador dos cookies, e vês o servidor recusar o cookie. Se o teu browser não deixar mudar cookies, aqui e nas fases 10 e 11, vê [O separador dos cookies não deixa mudar o valor](#o-separador-dos-cookies-não-deixa-mudar-o-valor). Rever: [O identificador vai assinado](../06-cookies-e-sessoes.md#o-identificador-vai-assinado).

1. Na janela anónima, abre a página do corredor, onde a partida ficou, com "Continuar a partida", no menu. Se o menu já não tiver essa ligação, carrega em "Começar" e em "Sair para o corredor". O que deves ver: o percurso `inicio` e `corredor`.

2. No separador dos cookies, faz duplo clique no valor do `fechado.sid` e copia-o todo (Ctrl+A e Ctrl+C; no Mac, Cmd+A e Cmd+C). Cola-o num ficheiro de texto, para o poderes repor. Volta a fazer duplo clique no valor e muda uma letra do identificador, entre o `s%3A` e o ponto: por exemplo, uma letra minúscula por outra. Carrega em Enter e recarrega a página do corredor, com o botão de recarregar do browser. Não faças nenhuma escolha com a letra mudada.

   O que deves ver: a página do corredor, sem "Por onde passaste", e sem "Continuar a partida" no menu. A assinatura, depois do ponto, já não bate certo com o identificador, e o servidor ignorou o cookie: tratou o pedido como o de um browser novo.

3. Volta a pôr o valor como estava, colado do ficheiro de texto, carrega em Enter e recarrega a página. O que deves ver: o percurso `inicio` e `corredor`, e "Continuar a partida" no menu. A sessão nunca saiu do servidor. O cookie com a letra mudada só não chegava até ela. Se a partida não voltar, vê [A partida desapareceu](#a-partida-desapareceu).

### Paragem 9

Um identificador com uma letra mudada não serve: o servidor confere a assinatura e ignora o cookie. Com a letra certa, a partida volta.

Pensa antes de continuares: e se mudasses uma letra da assinatura, depois do ponto, em vez de uma do identificador? A resposta: dava o mesmo. O servidor calcula outra vez a assinatura do identificador, com o seu segredo, e compara-a com a que veio. Se o identificador ou a assinatura mudaram, as duas já não são iguais. Sem o segredo, ninguém consegue escrever uma assinatura que o jogo aceite.

## Fase 10: O roubo e a fixação de uma sessão

Copias o cookie da janela normal para a anónima e vês as duas janelas a jogarem a mesma partida. É um roubo de sessão, feito entre as tuas próprias janelas. Rever: [O roubo e a fixação de uma sessão](../06-cookies-e-sessoes.md#o-roubo-e-a-fixação-de-uma-sessão) e [Uma sessão não é uma autenticação](../06-cookies-e-sessoes.md#uma-sessão-não-é-uma-autenticação).

1. Na janela normal, carrega em "Início" e em "Continuar a partida", que te leva à secretaria. Se o menu já não tiver essa ligação, carrega em "Começar", "Sair para o corredor" e "Entrar na secretaria". Depois carrega em "Levar a chave da sala 12 e voltar ao corredor". O que deves ver: o percurso a acabar em `secretaria` e `corredor`.

2. Na janela normal, abre as ferramentas de programador no separador dos cookies e escolhe `http://localhost:3000`. Faz duplo clique no valor do `fechado.sid` e copia-o todo (Ctrl+A e Ctrl+C; no Mac, Cmd+A e Cmd+C).

3. Na janela anónima, no separador dos cookies, faz duplo clique no valor do `fechado.sid`, apaga-o, cola o valor copiado e carrega em Enter. Depois recarrega a página do corredor da janela anónima.

   O que deves ver: o percurso da janela normal, com a `secretaria`, e "Continuar a partida" no menu, que leva à cena onde a janela normal está. Com o mesmo identificador, para o servidor as duas janelas são o mesmo browser. Quem tem o cookie, tem a sessão.

4. Na janela anónima, carrega em "Continuar a partida" e faz uma escolha. Depois, na janela normal, recarrega a página. O que deves ver: o percurso da janela normal ganhou a cena da escolha que fizeste na outra janela. As duas janelas jogam a mesma partida.

### Paragem 10

Duas janelas com o mesmo valor no cookie jogam a mesma partida: cada escolha numa delas aparece no percurso da outra. É um roubo de sessão.

Pensa antes de continuares: o guia diz que uma aplicação com autenticação tem de usar o `req.session.regenerate`, contra a fixação de sessão. O jogo precisa dele? A resposta: não. O `regenerate` dá à sessão um identificador novo num momento importante, como entrar com uma palavra-passe, para um identificador que o atacante já conhecia deixar de servir. O jogo não tem contas nem palavras-passe, e nenhum momento como esse. A sessão só separa as partidas, e não diz quem está a jogar.

## Fase 11: Terminar a sessão

"Desistir e voltar ao início", em cada cena durante uma partida, e "Jogar outra vez", na cena final, destroem a sessão no servidor e apagam o cookie no browser. Depois confirmas que o cookie copiado deixa de servir. Rever: [Terminar a sessão](../06-cookies-e-sessoes.md#terminar-a-sessão).

1. No `paginas.controller.js`, no fim do ficheiro, acrescenta a função que termina a partida:

   ```js
   /** POST /partida/fim: termina a partida, no servidor e no browser, e volta ao início. */
   export function terminarPartida(req, res) {
     // O destroy apaga a sessão no servidor, e o identificador deixa de servir.
     // Só depois de acabar se responde, dentro da função que ele recebe.
     req.session.destroy((erro) => {
       if (erro) {
         res.status(500).render("erro", { titulo: "Erro", mensagem: "Não foi possível terminar a partida." });
         return;
       }
       // O nome tem de ser o do name, na configuração da sessão, no server.js.
       res.clearCookie("fechado.sid");
       res.redirect(303, "/");
     });
   }
   ```

   É o cancelamento do guia, com a mensagem do jogo. No guia, o nome do cookie está numa constante, porque o catálogo é um só ficheiro. No jogo, o `res.clearCookie` está no controller, e o nome escreve-se nos dois ficheiros, com um comentário em cada um.

2. No `server.js`, na configuração da sessão, substitui a linha do `name` por esta, com um comentário que diz onde mais se usa o nome:

   ```js fragment
     name: "fechado.sid", // o nome do cookie no browser; o res.clearCookie, no paginas.controller.js, usa o mesmo
   ```

3. No `paginas.rotas.js`, acrescenta a `terminarPartida` ao `import`, que fica assim:

   ```js
   import { mostrarInicio, mostrarCena, fazerEscolha, mostrarNovaCena, criarNovaCena, terminarPartida } from "../controllers/paginas.controller.js";
   ```

   E a seguir à última rota, acrescenta:

   ```js
   router.post("/partida/fim", terminarPartida);
   ```

   Terminar a partida muda o que está guardado, e por isso é um `POST`. Guarda os três ficheiros e confirma que o jogo reiniciou.

4. No `views/cena.ejs`, na cena final, substitui a ligação `<p><a href="/cenas/inicio">Recomeçar</a></p>` por um botão que termina a partida:

   ```ejs
         <form method="post" action="/partida/fim">
           <button type="submit">Jogar outra vez</button>
         </form>
   ```

   E dentro do `if` do percurso, a seguir ao `</ol>` da lista "Por onde passaste", acrescenta o botão para as outras cenas:

   ```ejs
         <% if (!cena.final) { %>
           <form method="post" action="/partida/fim">
             <button type="submit" class="secundario">Desistir e voltar ao início</button>
           </form>
         <% } %>
   ```

   Numa cena final, o botão "Jogar outra vez" já termina a partida, e o "Desistir e voltar ao início" não aparece. A classe `secundario` desenha-o mais discreto do que as escolhas. Guarda.

5. O jogo reiniciou quando guardaste os ficheiros `.js`, e as partidas desapareceram. Prepara outra vez as duas janelas. Na janela normal, abre `http://localhost:3000/` e carrega em "Começar", "Sair para o corredor" e "Subir as escadas". Copia o valor do `fechado.sid` da janela normal para a anónima, como na fase 10, recarrega a página da anónima e carrega lá em "Continuar a partida". O que deves ver: nas duas janelas, a página "O primeiro andar", com o percurso `inicio`, `corredor` e `escadas`, e o botão "Desistir e voltar ao início" por baixo dele.

6. Na janela normal, com o separador "Rede" aberto, carrega em "Desistir e voltar ao início". O que deves ver: a página inicial, sem "Continuar a partida" no menu. No separador "Rede", o pedido `fim`, com o método `POST` e o código 303, e em "Response Headers" a linha `Set-Cookie: fechado.sid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`, com o valor vazio e uma data no passado. No separador dos cookies, o `fechado.sid` desapareceu.

7. Antes de recarregares a janela anónima, que ainda tem o valor copiado, prevê: mostra a partida? Depois recarrega a página do primeiro andar, na anónima.

   O que deves ver: a página do primeiro andar, sem "Por onde passaste" e sem "Continuar a partida". O cookie ainda está lá, com o valor copiado, mas o `destroy` apagou a sessão no servidor, e aquele identificador já não encontra nada. Se a partida ainda aparecer, vê [Depois de terminar, a janela com o cookie copiado ainda mostra a partida](#depois-de-terminar-a-janela-com-o-cookie-copiado-ainda-mostra-a-partida).

8. Na janela normal, joga até uma cena final: "Começar", "Sair para o corredor", "Subir as escadas" e "Atravessar o passadiço até ao ginásio". O que deves ver: a página "Fechado no ginásio", com "A partida acabou." rodeado a vermelho e o botão "Jogar outra vez". Por baixo, o percurso, sem o botão "Desistir e voltar ao início". Carrega em "Jogar outra vez": voltas à página inicial, sem "Continuar a partida" no menu.

### Paragem 11

"Desistir e voltar ao início" e "Jogar outra vez" destroem a sessão no servidor e apagam o cookie no browser, e um cookie copiado antes deixa de servir.

O ficheiro `views/cena.ejs` completo, como deve estar agora:

```ejs
<%# A página de uma cena. Recebe o titulo, a cena, com o texto e as escolhas,
    e o percurso da partida, com os códigos das cenas por onde o jogador passou. %>
<%- include("partials/cabecalho") %>
    <p class="texto-da-cena"><%= cena.texto %></p>
    <% if (cena.final) { %>
      <p class="fim">A partida acabou.</p>
      <form method="post" action="/partida/fim">
        <button type="submit">Jogar outra vez</button>
      </form>
    <% } else { %>
      <%# Cada escolha é um botão num formulário com POST, porque muda a partida.
          O i é a posição da escolha na lista, a contar do 0. O jogador conta as
          escolhas a partir do 1, e por isso o caminho leva i + 1. %>
      <ol class="escolhas">
        <% for (let i = 0; i < cena.escolhas.length; i++) { %>
          <li>
            <form method="post" action="/cenas/<%= cena.codigo %>/escolhas/<%= i + 1 %>">
              <button type="submit"><%= cena.escolhas[i].texto %></button>
            </form>
          </li>
        <% } %>
      </ol>
    <% } %>
    <% if (percurso.length > 0) { %>
      <h2>Por onde passaste</h2>
      <ol class="percurso">
        <% for (const codigo of percurso) { %>
          <li><%= codigo %></li>
        <% } %>
      </ol>
      <% if (!cena.final) { %>
        <form method="post" action="/partida/fim">
          <button type="submit" class="secundario">Desistir e voltar ao início</button>
        </form>
      <% } %>
    <% } %>
<%- include("partials/rodape") %>
```

Pensa antes de continuares: se a `terminarPartida` só chamasse o `res.clearCookie`, sem o `destroy`, o que mostrava a janela anónima no passo 7? A resposta: a partida. O `clearCookie` só apaga o cookie do browser que carregou em "Desistir e voltar ao início". A sessão continuava no servidor, e quem tivesse uma cópia do cookie continuava com ela. É o `destroy` que conta para a segurança.

## Fase 12: Um commit guarda uma fotografia do projeto

Guardas o passo 7 num commit, como guardaste os passos anteriores. Rever: [Um commit guarda uma fotografia do projeto](https://github.com/NunoMACastro/epms-2627-3ig-lp/blob/main/01-acesso-a-dados/03-arquitetura-e-setup-node.md#um-commit-guarda-uma-fotografia-do-projeto).

1. No segundo terminal, corre `git status`, para veres o que mudou desde o commit do passo 6. O que deves ver: doze ficheiros como `modified`, em "Changes not staged for commit" (alterações por preparar). Seis estão fora da pasta `views`: o `.env.example`, o `package-lock.json`, o `package.json`, o `src/controllers/paginas.controller.js`, o `src/rotas/paginas.rotas.js` e o `src/server.js`. Os outros seis são o `cena.ejs`, o `cena-nova.ejs`, o `erro.ejs`, o `inicio.ejs`, o `partials/cabecalho.ejs` e o `partials/rodape.ejs`. Por baixo, em "Untracked files" (ficheiros novos), a pasta `public/`, com a folha de estilos. O `.env` não aparece, porque o `.gitignore` o deixa de fora, e com ele o teu segredo.

2. Faz o commit e vê o histórico:

   ```bash
   git add .
   git commit -m "Passo 7: a partida guardada na sessão"
   git log --oneline
   ```

   O que deves ver: o `git log` mostra o commit deste passo no topo da lista, com os dos passos anteriores por baixo. Se o Git escrever `Please tell me who you are`, ou `Your name and email address were configured automatically`, vê [este problema](#please-tell-me-who-you-are-ou-your-name-and-email-address-were-configured-automatically).

3. Para o jogo: no primeiro terminal, carrega em Ctrl+C. O que deves ver: o terminal volta a aceitar comandos, e `http://localhost:3000/` deixa de responder. Fecha a janela anónima.

### Paragem 12

O passo 7 está guardado no Git, e o jogo está parado. Os teus ficheiros estão como os da pasta [fechado-na-escola-passo-07](../../exemplos/aplicacoes-em-browser/fechado-na-escola-passo-07/README.md), nos exemplos.

Pensa antes de continuares: o `.env` não foi no commit. Quem copiar o teu projeto do Git, o que tem de fazer para o jogo arrancar? A resposta: copiar o `.env.example` para `.env` e escrever lá a sua cadeia de ligação e um segredo seu, como na fase 3. Um segredo diferente do teu serve: o jogo só precisa de um, e os cookies assinados com o teu deixam de valer no jogo dele.

## Se alguma coisa falhar

1. Estás na pasta certa? Os comandos correm-se na pasta do jogo, onde está o `package.json`. O `pwd` mostra a pasta atual (no Windows, na linha de comandos clássica, `cd`, sem mais nada).
2. Guardaste o ficheiro? Uma mudança num `.ejs` vê-se ao recarregar a página, sem reiniciar. Uma mudança num `.js` que o jogo já usa faz o jogo reiniciar sozinho, e as partidas desaparecem.
3. O jogo arrancou? Depois de guardares um `.js`, o primeiro terminal tem de voltar a mostrar `Fechado na escola em http://localhost:3000`. Se mostrar um erro, vê [O jogo reinicia e para](#o-jogo-reinicia-e-para-com-failed-running-srcserverjs).
4. O browser mostra `{"erro":"Erro interno do servidor"}`? A causa está no primeiro terminal, na linha que começa por `Erro interno:`. Procura-a nos títulos abaixo.
5. O cookie não é o que esperavas? Abre o pedido no separador "Rede" e vê o `Set-Cookie` da resposta e o `Cookie` do pedido, como na [fase 7](#fase-7-cookies-o-browser-guarda-e-devolve).
6. O teu ficheiro está como o do laboratório? A pasta [fechado-na-escola-passo-07](../../exemplos/aplicacoes-em-browser/fechado-na-escola-passo-07/README.md), nos exemplos, tem os ficheiros como ficam no fim do laboratório. O controller fica igual ao dela no fim da fase 11; antes disso, compara as duas funções da escolha com as da paragem 5. O `server.js` fica igual no fim da fase 11, e até lá compara-o com o da paragem 6.

### O seed ou o jogo não chegam à base de dados

O seed escreve `O seed falhou`, ou o jogo escreve `Não foi possível ligar à base de dados` e não aceita pedidos. Confirma que tens internet, que o `.env` tem a tua cadeia de ligação na linha `MONGODB_URI=` e que o Atlas aceita o endereço IP da rede onde estás. O resto da mensagem diz a causa, e o [laboratório do passo 1](https://github.com/NunoMACastro/epms-2627-3ig-lp/blob/main/01-acesso-a-dados/laboratorios/03-arquitetura-e-setup-node-laboratorio.md#se-alguma-coisa-falhar) tem a solução de cada uma.

### O jogo reinicia e para, com "Failed running 'src/server.js'"

Há um erro num ficheiro `.js`, e o `--watch` fica à espera de que o corrijas. Por cima dessa linha, procura a que começa pelo tipo do erro, como `SyntaxError` ou `Error`: diz o que está mal e, muitas vezes, em que ficheiro. Com `does not provide an export named 'terminarPartida'`, a função está no `import` do router e falta-lhe o `export` no controller, ou o nome está escrito de outra maneira. Se a linha de cima for a do segredo, vê o problema seguinte. Corrige e guarda, e o jogo volta a arrancar sozinho.

### A página aparece sem o aspeto do jogo

A página tem a letra e as cores do browser, sem a folha de caderno, ou `http://localhost:3000/estilos.css` dá "Página não encontrada". O browser não recebe a folha de estilos. No separador "Rede", recarrega a página e procura o pedido `estilos.css`. Com o código 404, confirma que a pasta `public` está na raiz do jogo, ao lado da `views`, e não dentro da `src`. Confirma também que o ficheiro se chama `estilos.css` e que o `server.js` tem o `app.use(express.static("public"));` a seguir ao `app.set`, antes das rotas. Sem nenhum pedido `estilos.css`, falta a linha do `<link>` no `cabecalho.ejs`, ou o `href` não é `/estilos.css`. Se o pedido dá 200 e a página continua sem aspeto, o `estilos.css` ficou vazio ou cortado: copia-o outra vez do exemplo.

### Falta o SESSION_SECRET no ficheiro .env

O primeiro terminal mostra esta mensagem, e o jogo não arranca. Na fase 3, antes de escreveres o segredo no `.env`, é o que deve acontecer. Depois disso, há três causas possíveis: o `.env` não tem a linha `SESSION_SECRET=`, a linha tem o nome escrito de outra maneira, ou não tem nada depois do `=`. Confirma as três, guarda o `.env` e liga outra vez o jogo, com Ctrl+C e `npm run dev`. O segredo vai no `.env`, e não no `.env.example`.

### Cannot find package 'express-session'

O primeiro terminal mostra `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'express-session'`, e o jogo não arranca. O `server.js` já tem o `import`, mas o pacote não está instalado nesta pasta. No segundo terminal, dentro da pasta do jogo, corre `npm install express-session@1.19.0`, e depois guarda o `server.js` para o jogo voltar a arrancar.

### Todas as páginas dão um erro interno, com Cannot read properties of undefined (reading 'percurso')

Todas as páginas mostram `{"erro":"Erro interno do servidor"}`, e o terminal mostra esta linha depois de `Erro interno:`. O `req.session` ainda não existe quando o middleware do `res.locals` corre, porque está acima do middleware das sessões, no `server.js`. Como o middleware do `res.locals` corre em todos os pedidos, nenhuma página funciona. A ordem certa é a da paragem 6: o registo, os dois que leem o corpo, a sessão, o `res.locals`, as rotas e o middleware final. Se o erro só aparecer ao abrir uma cena, desde a fase 5, é o middleware das sessões que está abaixo do `app.use("/", paginasRotas)`.

### percurso is not defined ou cenaAtual is not defined

O browser mostra `{"erro":"Erro interno do servidor"}`, e o terminal mostra esta mensagem depois de `Erro interno:`. Muitas vezes, antes dela, aparecem o caminho de um modelo `.ejs` e as linhas à volta da que falhou, com `>>`. Com `percurso is not defined` e o caminho do `cena.ejs`, uma função do controller pede a página da cena sem lhe passar o percurso. Confirma o `percurso: percurso` no `res.render` da `mostrarCena` e, na fase 1, também no da `fazerEscolha`. Com `percurso is not defined` logo a seguir a `Erro interno:`, sem nenhum modelo, ficou no controller uma linha que usa a variável da fase 1. Apagaste-a na fase 5: compara as duas funções com as da paragem 5. Com `cenaAtual is not defined` e o caminho do `cabecalho.ejs`, o menu usa a `cenaAtual`, mas falta o middleware do `res.locals` da fase 6. Ou o nome está escrito de outra maneira num dos dois sítios.

### Cannot read properties of undefined (reading 'push')

Uma escolha mostra `{"erro":"Erro interno do servidor"}`, e o terminal mostra esta linha. É a primeira escolha de uma partida, e a sessão ainda não tem percurso: falta o `if (!req.session.percurso)` antes do `push`, na `fazerEscolha`, ou está escrito com outro nome. Volta ao passo 3 da [fase 5](#fase-5-o-que-o-middleware-faz-a-cada-pedido-http).

### Uma escolha dá "Página não encontrada"

Nenhuma rota respondeu à escolha, e respondeu o middleware final. Se o separador "Rede" mostrar um `GET` para `/cenas/.../escolhas/...`, a escolha ainda é uma ligação. Falta o `<form method="post">` no `cena.ejs`, ou a página no browser é antiga, de antes de guardares, e basta recarregá-la. Se mostrar um `POST`, a rota no `paginas.rotas.js` ainda é `router.get`, ou o caminho do `action` não é igual ao da rota. Abrir o endereço de uma escolha na barra faz um `GET`, e por isso dá sempre esta página, desde a fase 2.

### A partida desapareceu

Há quatro causas possíveis, e nenhuma é um erro no código. O jogo reiniciou, porque guardaste um `.js`: as sessões estavam na memória. Passaram mais de 30 minutos desde a última escolha, e o cookie expirou. Estás noutra janela, anónima, ou noutro browser, e é outra sessão. Ou fizeste uma escolha com o cookie mudado, na fase 9: o servidor começou uma sessão nova, e o browser trocou o cookie pelo dela. A partida antiga continua no servidor, mas já nenhum cookie leva até ela. Começa uma partida nova.

### Duas janelas veem a mesma partida

Antes da fase 5, é o que deve acontecer: o percurso está numa só variável do servidor. Depois da fase 5, não é um erro se as duas janelas forem normais, do mesmo browser, ou separadores: partilham os cookies, e por isso a sessão. Duas partidas no mesmo computador pedem uma janela normal e uma anónima, ou dois browsers. Se uma delas é anónima e as duas veem a mesma partida, o percurso ainda está numa variável. Confirma que apagaste o `let percurso = [];` e que as duas funções usam o `req.session.percurso`, como na paragem 5.

### O separador dos cookies não deixa mudar o valor

Alguns browsers, ou computadores com regras da escola, não deixam editar cookies nas ferramentas de programador. Confirma que fazes duplo clique na célula do valor, e não no nome. Se mesmo assim não der, faz as fases 9 a 11 com o código e as paragens, e vê as experiências no projetor ou num computador que deixe.

### Depois de terminar, a janela com o cookie copiado ainda mostra a partida

A sessão continua no servidor. Confirma que a `terminarPartida` chama o `req.session.destroy`, e não só o `res.clearCookie`. Confirma também que carregaste em "Desistir e voltar ao início", com o `POST` a `fim` no separador "Rede". Se o cookie da janela normal não desapareceu, o nome do `res.clearCookie` não é igual ao do `name`, no `server.js`. Por fim, confirma que a anónima tinha o valor copiado depois do último reinício do jogo, como no passo 5 da [fase 11](#fase-11-terminar-a-sessão), e que recarregaste a página da anónima.

### Please tell me who you are, ou Your name and email address were configured automatically

O Git não tem o teu nome nem o teu email nesta pasta. Uma pasta copiada precisa do `git config` de [O que precisas](#o-que-precisas). Corre `git config user.name "O teu nome"` e `git config user.email "o teu email da escola"`. Se o Git recusou o commit, repete-o. Se o fez com o nome da conta do computador, os commits seguintes já levam o teu nome. Não uses o comando com `--global` que o Git sugere.

## Desafios

1. Só as últimas 10 cenas. Quem anda às voltas entre o corredor e a secretaria junta uma cena ao percurso por cada escolha, e a sessão vai crescendo na memória do servidor. Faz com que o percurso guarde só as últimas 10 cenas: com a 11.ª, sai a mais antiga. "Continuar a partida" continua a levar à cena onde estás. Pista: o percurso é um array, e o que sai é sempre o primeiro elemento.
2. Os títulos em "Por onde passaste". A lista mostra os códigos, como `escadas`, e quem joga preferia ler os títulos, como "O primeiro andar". Faz com que a lista mostre os títulos, sem os guardar na sessão: a sessão continua só com os códigos. Pista: os títulos estão na base de dados, e o controller já sabe pedir uma cena ao service.

## Antes de terminares

- [ ] O jogo tem o aspeto da folha de caderno, com o `estilos.css` na pasta `public`.
- [ ] Uma janela normal e uma anónima jogam partidas separadas, cada uma com o seu "Por onde passaste".
- [ ] Recarregar a página depois de uma escolha não junta outra vez a cena ao percurso, e o separador "Rede" mostra o `POST` com o 303.
- [ ] "Continuar a partida" aparece no menu só com uma partida em curso, e leva à última cena do percurso.
- [ ] Viste o `Set-Cookie` e o `Cookie` no separador "Rede", e o `fechado.sid` com o `HttpOnly` e o `SameSite` no separador dos cookies.
- [ ] Depois de "Desistir e voltar ao início", o cookie desapareceu do browser, e o valor copiado para a outra janela deixou de servir.
- [ ] O segredo está só no `.env`, e o `.env.example` tem a linha `SESSION_SECRET=` vazia.
- [ ] O `git log --oneline` mostra o commit deste passo no topo.
- [ ] O jogo está parado.
- [ ] Consegues explicar, por palavras tuas, o caminho de uma escolha. O que segue no pedido, o que o servidor guarda e onde, e o que o browser recebe e guarda?

![Rodapé](../../imagens/rodape.png)
