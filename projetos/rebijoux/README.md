# Rebijoux

Site da [Rebijoux](https://rebijoux.fr/), que recicla ouro e registra joias na blockchain. Mostra o passaporte do anel de esmeralda, a origem do ouro e doze joias do ateliê [Violette Stehli](https://violettestehli.com/fr). Em francês, inglês e português, sem framework e sem dependências.

## Como a blockchain é usada

| Rede | O que guarda | O que prova |
|---|---|---|
| Ethereum | O token do anel (ERC-721), com ficha e foto no Arweave | Que a Rebijoux criou o passaporte, quando, e que a ficha e a foto não mudaram |
| Bitcoin | A impressão digital do registro (`registre/registre.json`), pelo OpenTimestamps | Que os certificados, o relatório, as fichas e os documentos privados já existiam assim naquela data |

- **Ethereum:** o navegador pergunta a quatro servidores públicos e só aceita o que dois deles responderem igual. Data e carteira criadora são lidas da transação original.
- **Bitcoin:** `js/ots.js` lê e cria provas OpenTimestamps. O cabeçalho do bloco é conferido no próprio navegador, com a prova de trabalho.
- **Ateliê:** qualquer pessoa pode datar a ficha de uma joia no Bitcoin, sem carteira e sem taxa. Criar um token na Ethereum exige a carteira da Rebijoux.

A blockchain não confere metal nem pedra. Isso continua sendo papel da fundição e de um gemólogo.

## Privacidade

- Nenhum documento publicado tem nome de cliente, endereço ou dado bancário.
- As faturas e os recibos ficam com a Rebijoux. O registro guarda só a impressão digital SHA-256, então um auditor que receba o original consegue conferi-lo.
- O ateliê recusa e-mail, telefone e IBAN, porque o que vai para uma blockchain não se apaga.
- Os servidores públicos consultados veem o endereço IP de quem verifica.

## Manutenção

`node registre.mjs`, na pasta `projetos`, refaz os PDFs, as fichas e o registro e pede um carimbo novo. Rode só quando um documento ou uma ficha mudar. Algumas horas depois, `node registre.mjs --upgrade` grava o bloco do Bitcoin na prova. Sem isso o site também funciona, mas precisa consultar os calendários do OpenTimestamps.

Um novo lote na Ethereum precisa ser acrescentado em `LOTS`, em `js/core.js`.

Marcas, fotos e vídeos são da Rebijoux e de Violette Stehli, usados com autorização.
