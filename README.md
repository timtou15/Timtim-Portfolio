# Timtim Portfolio

Portfólio pessoal de **Luiz Carlos Gomes Cabral (Timtim)**, engenheiro da computação e desenvolvedor web.
*Personal portfolio of Luiz Carlos Gomes Cabral (Timtim), computer engineer and web developer.*

![Página inicial](images/portfolio/portfolio-site.jpg)

## Projetos em destaque / Featured projects

| Projeto | Status | Stack | Links |
| --- | --- | --- | --- |
| **CaseGuard**: console de operações de suporte e risco (fila de casos com SLA, motor de risco AML/KYC explicável, triagem de sanções, QA e trilha de auditoria) | 🚧 Em construção | JavaScript (ES Modules), Node.js test runner | [demo](https://timtou15.github.io/caseguard/) · [código](https://github.com/timtou15/caseguard) |
| **Explorador Pokémon**: explore mais de 1.300 Pokémon e formas com busca, filtros, evoluções, times, batalha e modo offline | ✅ Concluído | React, TypeScript, Tailwind CSS, Vite, PokéAPI | [demo](https://timtou15.github.io/pokemon-explorer-project/) · [código](https://github.com/timtou15/pokemon-explorer-project) |
| **Pet Shop Mania**: agendamento em etapas com calendário próprio, perfis dos pets e painel da equipe com arrastar e soltar | ✅ Concluído | HTML, CSS, JavaScript | [demo](https://timtou15.github.io/Timtim-Portfolio/projetos/pet-shop-mania/) · [código](projetos/pet-shop-mania) |
| **Celulares & Cia**: loja de demonstração com montador de PC, comparador, busca tolerante a erros e carrinho | ✅ Concluído | HTML, CSS, JavaScript | [demo](https://timtou15.github.io/Timtim-Portfolio/projetos/celulares-e-cia/) · [código](projetos/celulares-e-cia) |
| **Rebijoux**: joias de ouro reciclado com passaporte conferido ao vivo na Ethereum e certificados registrados no Bitcoin | ✅ Concluído | HTML, CSS, JavaScript, Ethereum, Bitcoin | [demo](https://timtou15.github.io/Timtim-Portfolio/projetos/rebijoux/) · [código](projetos/rebijoux) |
| **Este portfólio** | ✅ Concluído | HTML, CSS, JavaScript | [código](https://github.com/timtou15/Timtim-Portfolio) |

## Recursos / Features

- Navegação animada entre seções e menu lateral responsivo
- Português e inglês (detecta o idioma do navegador e lembra a escolha); currículo em PT ou EN conforme o idioma
- Tema claro e escuro e cinco cores de destaque
- Seção de projetos em cards, com status (concluído / em construção), tecnologias, links e filtro
- Experiência profissional e formação em linha do tempo
- Metadados Open Graph para um preview bonito ao compartilhar o link no LinkedIn
- Formulário de contato que envia direto para o e-mail via [FormSubmit](https://formsubmit.co), sem sair da página

## Estrutura / Structure

```
Timtim-Portfolio/
├── index.html
├── css/
│   ├── style.css
│   └── skins/              # color-1 … color-5 e o seletor de tema
├── js/
│   ├── script.js           # traduções (data-i18n), navegação, filtro de projetos
│   └── style-switcher.js   # cores e modo escuro
├── images/
│   ├── hero.jpg
│   └── portfolio/          # capas dos projetos
├── Curriculo_Luiz_Cabral_PT.pdf
└── CV_Luiz_Cabral_EN.pdf
```

## Como adicionar um projeto / Adding a project

1. Coloque a imagem de capa em `images/portfolio/` (proporção 16:10).
2. Copie um bloco `<article class="portfolio-item">` em `index.html` e use `data-status="done"` ou `data-status="wip"`.
3. Para textos traduzidos, use `data-i18n="projects.<nome>.desc"` e adicione a chave em `pt` e `en` no objeto `translations` de `js/script.js`.

## Rodar localmente / Run locally

Abra o `index.html` no navegador ou sirva a pasta:

```bash
python -m http.server 8000
```

## Contato / Contact

- LinkedIn: [Luiz Carlos](https://www.linkedin.com/in/luiz-carlos-g-431472240/)
- GitHub: [timtou15](https://github.com/timtou15)
- E-mail: luizgomescabral3@gmail.com

## Licença / License

MIT
