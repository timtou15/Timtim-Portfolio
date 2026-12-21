/* ============================= Translations ============================= */
// Every element with data-i18n="key" gets its text from here, and every
// element with data-i18n-placeholder="key" gets its placeholder.
const translations = {
    pt: {
        "nav.home": "Início",
        "nav.about": "Sobre",
        "nav.services": "Serviços",
        "nav.portfolio": "Projetos",
        "nav.contact": "Contato",

        "home.hello": "Olá, meu nome é",
        "home.profession": "Eu sou",
        "home.bio": "Engenheiro da computação e desenvolvedor web. Crio aplicações com React, TypeScript e JavaScript e levo para o código a experiência de anos em atendimento ao cliente, suporte técnico e análise de casos com base em risco. Nas horas vagas, jogo xadrez",
        "home.seeProjects": "Ver projetos",
        "home.hireMe": "Fale comigo",

        "about.title": "Sobre mim",
        "about.heading": "Sou Luiz, também conhecido como Timtim:",
        "about.role": "engenheiro da computação e desenvolvedor web",
        "about.text": "Comecei no desenvolvimento web no SENAI e me formei em Engenharia da Computação pela ENIAC. No caminho, trabalhei com atendimento ao cliente, suporte técnico, consultoria de TI e, mais recentemente, como moderador de conteúdo bilíngue (Trust & Safety) para as plataformas da Meta, analisando mais de 400 casos por dia. Hoje junto as duas coisas: construo ferramentas web que resolvem problemas reais de quem atende e analisa casos.",
        "about.birthday": "Aniversário",
        "about.birthdayValue": "18 fev 2004",
        "about.age": "Idade",
        "about.degree": "Formação",
        "about.degreeValue": "Eng. da Computação (2025)",
        "about.city": "Cidade",
        "about.languages": "Idiomas",
        "about.languagesValue": "Português, Inglês (C1)",
        "about.downloadCV": "Baixar currículo",
        "about.experience": "Experiência",
        "about.education": "Formação",

        "skills.front": "Front-end",
        "skills.back": "Back-end e dados",
        "skills.tools": "Ferramentas",
        "skills.ops": "Operações",
        "skills.opsSupport": "Suporte ao cliente",
        "skills.opsQa": "Qualidade e calibração",
        "skills.opsKyc": "Noções de KYC/AML",
        "skills.opsDocs": "Documentação técnica",

        "exp.tp.title": "Moderador de conteúdo bilíngue (Trust & Safety) · Teleperformance",
        "exp.tp.text": "Análise de mais de 400 casos por dia para Instagram, Facebook e Threads, com metas de precisão, qualidade e produtividade, decisões documentadas para auditoria e escalonamento de casos graves.",
        "exp.it.title": "Consultor de TI (freelance)",
        "exp.it.text": "Sites responsivos com HTML, CSS, JavaScript e WordPress, do levantamento de requisitos à publicação, além de suporte técnico e manuais para pequenas empresas.",
        "exp.samsung.title": "Suporte técnico · B2X Care Solutions (Samsung)",
        "exp.samsung.text": "Suporte a clientes Samsung em configuração e software de dispositivos, com foco em resolução no primeiro contato.",

        "edu.eniac.title": "Bacharelado em Engenharia da Computação · ENIAC",
        "edu.eniac.text": "Programação em C e C#, bancos de dados relacionais e NoSQL, AJAX, JSON e fundamentos de hardware, redes e sistemas.",
        "edu.senai.title": "Técnico em Informática para Internet · SENAI",
        "edu.senai.text": "Minha porta de entrada no desenvolvimento web: lógica de programação, HTML, CSS, JavaScript e PHP.",
        "edu.efset.title": "EF SET English Certificate · C1 (avançado)",
        "edu.efset.link": "Ver certificado",

        "services.title": "Serviços",
        "services.webapp": "Aplicações web interativas",
        "services.webappDesc": "Aplicações com React, TypeScript ou JavaScript puro, consumindo APIs, com busca, filtros, favoritos e estado persistente.",
        "services.responsive": "Sites responsivos",
        "services.responsiveDesc": "Sites que funcionam bem em qualquer tela, do celular ao monitor ultrawide, com foco em desempenho e acessibilidade.",
        "services.tools": "Ferramentas internas e painéis",
        "services.toolsDesc": "Painéis e ferramentas para equipes de operação: filas, SLAs, indicadores de qualidade e trilhas de auditoria.",
        "services.custom": "Desenvolvimento sob medida",
        "services.customDesc": "Soluções web pensadas para a sua necessidade, do levantamento de requisitos à publicação e aos ajustes depois do lançamento.",
        "services.visual": "Identidade visual e interface",
        "services.visualDesc": "Design de interface e paleta de cores consistentes para fortalecer a presença visual da sua marca.",
        "services.support": "Suporte técnico e documentação",
        "services.supportDesc": "Diagnóstico de problemas, manuais de usuário e bases de conhecimento que reduzem chamados repetidos.",

        "portfolio.title": "Projetos",
        "portfolio.heading": "Meus projetos",
        "portfolio.filterAll": "Todos",
        "portfolio.filterDone": "Concluídos",
        "portfolio.filterWip": "Em construção",
        "portfolio.done": "Concluído",
        "portfolio.wip": "Em construção",
        "portfolio.code": "Código",
        "portfolio.demo": "Ver demo",
        "portfolio.more": "Ver tudo no GitHub",

        "projects.chargeback.desc": "Mesa de operações de chargeback: fila de disputas Visa e Mastercard por prazo, dossiê de provas por código de motivo, chance de vitória explicável, Compelling Evidence 3.0 e laboratório para decidir quais disputas contestar. Dados 100% fictícios.",
        "projects.caseguard.desc": "Console de operações de suporte e risco: fila de casos com SLA, motor de risco AML/KYC explicável, triagem de sanções, calibração de qualidade e trilha de auditoria. Dados 100% sintéticos.",
        "projects.caseguard.tagI18n": "PT/EN",
        "projects.caseguard.tagA11y": "Acessibilidade",
        "projects.pokemon.name": "Explorador Pokémon",
        "projects.pokemon.desc": "Aplicação web que consome a PokéAPI para explorar mais de 1.300 Pokémon e formas, com busca por nome ou número, filtros por tipo, geração e estatísticas, favoritos, evoluções, movimentos, times, simulador de batalha, gráfico radar e modo offline.",
        "projects.portfolio.name": "Este portfólio",
        "projects.portfolio.desc": "Site pessoal com navegação animada entre seções, tema claro e escuro, cinco cores de destaque e conteúdo em português e inglês, tudo sem frameworks.",
        "projects.petshop.desc": "Agendamento em etapas com calendário próprio, perfis dos pets com vacinas e painel da equipe com arrastar e soltar e gráficos. Funciona sem internet.",
        "projects.store.name": "Loja de hardware",
        "projects.store.desc": "Loja de demonstração com 173 produtos e 150 fotos reais de peças, montador de PC que confere soquete, gabinete, placa de vídeo e fonte, montagens prontas, comparador, busca que aceita erro de digitação e carrinho completo.",
        "projects.rebijoux.desc": "Joias de ouro reciclado de uma marca francesa, com passaporte digital conferido ao vivo na Ethereum e certificados registrados no Bitcoin, sem carteira e sem taxa. Em três idiomas.",

        "contact.title": "Contato",
        "contact.questions": "VAMOS CONVERSAR?",
        "contact.sub": "Disponível para começar imediatamente, presencial, híbrido ou remoto",
        "contact.phone": "Telefone",
        "contact.viewProfile": "Ver perfil",
        "contact.sendEmail": "ENVIE UMA MENSAGEM",
        "contact.reply": "Respondo o mais rápido possível",

        "form.name": "Nome",
        "form.subject": "Assunto",
        "form.message": "Mensagem",
        "form.send": "Enviar mensagem",
        "form.sending": "✓ Pronto! Sua mensagem está a caminho. Pode continuar navegando.",
        "form.success": "✓ Mensagem entregue. Obrigado pelo contato! Respondo em breve.",
        "form.error": "Não foi possível enviar pelo site agora.",
        "form.fallback": "Enviar pelo meu e-mail",
        "form.reason": "Motivo",
        "form.timeout": "O serviço demorou demais para confirmar. Sua mensagem pode ter chegado; para garantir, use:",
        "form.alternative": "Enviar pela página do FormSubmit",

        "switcher.colors": "Cores do tema"
    },
    en: {
        "nav.home": "Home",
        "nav.about": "About",
        "nav.services": "Services",
        "nav.portfolio": "Projects",
        "nav.contact": "Contact",

        "home.hello": "Hello, my name is",
        "home.profession": "I'm a",
        "home.bio": "Computer engineer and web developer. I build applications with React, TypeScript and JavaScript, and I bring years of customer support, technical support and risk-based case review into the code I write. In my free time, I play chess",
        "home.seeProjects": "See projects",
        "home.hireMe": "Get in touch",

        "about.title": "About Me",
        "about.heading": "I'm Luiz, also known as Timtim:",
        "about.role": "computer engineer and web developer",
        "about.text": "I started web development at SENAI and graduated in Computer Engineering from ENIAC. Along the way I worked in customer service, technical support, IT consulting and, most recently, as a bilingual content moderator (Trust & Safety) for Meta's platforms, reviewing 400+ cases a day. Now I bring both together: I build web tools that solve real problems for the people who handle and review cases.",
        "about.birthday": "Birthday",
        "about.birthdayValue": "18 Feb 2004",
        "about.age": "Age",
        "about.degree": "Degree",
        "about.degreeValue": "Computer Engineering (2025)",
        "about.city": "City",
        "about.languages": "Languages",
        "about.languagesValue": "Portuguese, English (C1)",
        "about.downloadCV": "Download CV",
        "about.experience": "Experience",
        "about.education": "Education",

        "skills.front": "Front-end",
        "skills.back": "Back-end & data",
        "skills.tools": "Tools",
        "skills.ops": "Operations",
        "skills.opsSupport": "Customer support",
        "skills.opsQa": "Quality & calibration",
        "skills.opsKyc": "KYC/AML fundamentals",
        "skills.opsDocs": "Technical writing",

        "exp.tp.title": "Bilingual Content Moderator (Trust & Safety) · Teleperformance",
        "exp.tp.text": "Reviewed 400+ cases a day for Instagram, Facebook and Threads against accuracy, quality and productivity targets, with audit-ready decisions and escalation of high-severity cases.",
        "exp.it.title": "IT Consultant (freelance)",
        "exp.it.text": "Responsive websites with HTML, CSS, JavaScript and WordPress, from requirements to launch, plus technical support and user guides for small businesses.",
        "exp.samsung.title": "Technical Support · B2X Care Solutions (Samsung)",
        "exp.samsung.text": "Supported Samsung customers with device setup and software, focused on first-contact resolution.",

        "edu.eniac.title": "Bachelor's in Computer Engineering · ENIAC",
        "edu.eniac.text": "C and C# programming, relational and NoSQL databases, AJAX, JSON and the fundamentals of hardware, networks and systems.",
        "edu.senai.title": "Web Development Technician · SENAI",
        "edu.senai.text": "My way into web development: programming logic, HTML, CSS, JavaScript and PHP.",
        "edu.efset.title": "EF SET English Certificate · C1 (advanced)",
        "edu.efset.link": "View certificate",

        "services.title": "Services",
        "services.webapp": "Interactive web applications",
        "services.webappDesc": "Apps built with React, TypeScript or plain JavaScript that consume APIs, with search, filters, favorites and persistent state.",
        "services.responsive": "Responsive websites",
        "services.responsiveDesc": "Websites that work well on any screen, from phones to ultrawide monitors, with a focus on performance and accessibility.",
        "services.tools": "Internal tools & dashboards",
        "services.toolsDesc": "Dashboards and tools for operations teams: queues, SLAs, quality metrics and audit trails.",
        "services.custom": "Custom development",
        "services.customDesc": "Web solutions built around your needs, from gathering requirements to launch and post-launch tweaks.",
        "services.visual": "Visual identity & UI",
        "services.visualDesc": "Interface design and a consistent color palette that strengthen your brand's visual presence.",
        "services.support": "Tech support & documentation",
        "services.supportDesc": "Troubleshooting, user guides and knowledge bases that cut down repeat tickets.",

        "portfolio.title": "Projects",
        "portfolio.heading": "My projects",
        "portfolio.filterAll": "All",
        "portfolio.filterDone": "Completed",
        "portfolio.filterWip": "In progress",
        "portfolio.done": "Completed",
        "portfolio.wip": "In progress",
        "portfolio.code": "Code",
        "portfolio.demo": "Live demo",
        "portfolio.more": "See everything on GitHub",

        "projects.chargeback.desc": "Chargeback operations desk: Visa and Mastercard dispute queue sorted by deadline, evidence dossier per reason code, explainable win odds, Compelling Evidence 3.0 and a strategy lab to decide which disputes to fight. 100% fictional data.",
        "projects.caseguard.desc": "Support and risk operations console: case queue with SLA tracking, explainable AML/KYC risk engine, sanctions screening, QA calibration and audit trail. 100% synthetic data.",
        "projects.caseguard.tagI18n": "PT/EN",
        "projects.caseguard.tagA11y": "Accessibility",
        "projects.pokemon.name": "Pokémon Explorer",
        "projects.pokemon.desc": "Web app built on the PokéAPI to explore 1,300+ Pokémon and forms, with search by name or number, filters by type, generation and stats, favorites, evolutions, moves, teams, a battle simulator, radar charts and offline mode.",
        "projects.portfolio.name": "This portfolio",
        "projects.portfolio.desc": "Personal website with animated section navigation, light and dark themes, five accent colors and content in Portuguese and English, all without frameworks.",
        "projects.petshop.desc": "Step-by-step booking with a custom calendar, pet profiles with vaccines, and a staff board with drag and drop and charts. Works offline. In Portuguese.",
        "projects.store.name": "Hardware store",
        "projects.store.desc": "Demo store with 173 products and 150 real part photos, a PC builder that checks socket, case, graphics card and power supply, ready-made builds, product comparison, typo-tolerant search and a full cart. In Portuguese.",
        "projects.rebijoux.desc": "Recycled gold jewellery from a French brand, with a digital passport checked live on Ethereum and certificates timestamped on Bitcoin, with no wallet and no fee. In three languages.",

        "contact.title": "Contact Me",
        "contact.questions": "LET'S TALK?",
        "contact.sub": "Available to start right away, on-site, hybrid or remote",
        "contact.phone": "Phone",
        "contact.viewProfile": "View profile",
        "contact.sendEmail": "SEND ME A MESSAGE",
        "contact.reply": "I'll reply as soon as possible",

        "form.name": "Name",
        "form.subject": "Subject",
        "form.message": "Message",
        "form.send": "Send message",
        "form.sending": "✓ Done! Your message is on its way. You can keep browsing.",
        "form.success": "✓ Message delivered. Thanks for reaching out! I will reply soon.",
        "form.error": "Couldn't send through the site right now.",
        "form.fallback": "Send from my email app",
        "form.reason": "Reason",
        "form.timeout": "The service took too long to confirm. Your message may have arrived; to be sure, use:",
        "form.alternative": "Send through the FormSubmit page",

        "switcher.colors": "Theme Colors"
    }
};

const typingStrings = {
    pt: ["Desenvolvedor Web", "Engenheiro da Computação", "Analista de Suporte", "Jogador de Xadrez"],
    en: ["Web Developer", "Computer Engineer", "Support Analyst", "Chess Player"]
};

const cvFiles = {
    pt: "Curriculo_Luiz_Cabral_PT.pdf",
    en: "CV_Luiz_Cabral_EN.pdf"
};

/* ============================= Language ============================= */
function detectLanguage() {
    const saved = localStorage.getItem("lang");
    if (saved === "pt" || saved === "en") return saved;
    return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
}

let currentLanguage = detectLanguage();
let typed = null;

function startTypingAnimation() {
    if (typeof Typed === "undefined") return; // CDN unavailable: keep the static text
    if (typed) typed.destroy();
    typed = new Typed(".typing", {
        strings: typingStrings[currentLanguage],
        typeSpeed: 80,
        backSpeed: 60,
        backDelay: 1400,
        loop: true
    });
}

function applyLanguage() {
    const t = translations[currentLanguage];
    document.documentElement.lang = currentLanguage === "pt" ? "pt-BR" : "en";

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const value = t[el.dataset.i18n];
        if (value !== undefined) el.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const value = t[el.dataset.i18nPlaceholder];
        if (value !== undefined) el.placeholder = value;
    });

    document.getElementById("download-cv").href = cvFiles[currentLanguage];

    // The flag shows the language you switch TO
    const icon = document.getElementById("language-icon");
    icon.className = currentLanguage === "pt" ? "flag-icon flag-icon-us" : "flag-icon flag-icon-br";
    document.querySelector(".language-switcher").setAttribute(
        "aria-label", currentLanguage === "pt" ? "Switch to English" : "Mudar para português"
    );

    startTypingAnimation();
}

document.querySelector(".language-switcher").addEventListener("click", () => {
    currentLanguage = currentLanguage === "pt" ? "en" : "pt";
    localStorage.setItem("lang", currentLanguage);
    applyLanguage();
});

/* ============================= Age ============================= */
(function updateAge() {
    const birth = new Date(2004, 1, 18);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    if (now.getMonth() < birth.getMonth() ||
        (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) {
        age--;
    }
    document.getElementById("age").textContent = age;
})();

/* ============================= Navigation ============================= */
const navLinks = document.querySelectorAll(".nav li a"),
    allSection = document.querySelectorAll(".section");

let activeSectionIndex = 0;
let isAnimating = false;

function updateNav(target) {
    navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + target);
    });
}

function changeSection(target) {
    const newSectionIndex = Array.from(allSection).findIndex(section => section.id === target);
    if (newSectionIndex === -1 || newSectionIndex === activeSectionIndex || isAnimating) return;
    isAnimating = true;

    const currentSection = allSection[activeSectionIndex];
    const nextSection = allSection[newSectionIndex];

    currentSection.style.zIndex = "1";
    nextSection.style.zIndex = "2";
    nextSection.scrollTop = 0;

    if (newSectionIndex > activeSectionIndex) {
        currentSection.classList.add("slide-out-left");
        nextSection.classList.add("slide-in-right");
    } else {
        currentSection.classList.add("slide-out-right");
        nextSection.classList.add("slide-in-left");
    }

    setTimeout(() => {
        currentSection.classList.remove("active", "slide-out-left", "slide-out-right");
        nextSection.classList.remove("slide-in-left", "slide-in-right");
        nextSection.classList.add("active");
        currentSection.style.zIndex = "0";
        activeSectionIndex = newSectionIndex;
        isAnimating = false;
    }, 500);
}

function goTo(target) {
    updateNav(target);
    changeSection(target);
    closeMenu();
    history.replaceState(null, "", "#" + target);
}

function closeMenu() {
    document.querySelector(".timtim").classList.remove("open");
    document.querySelector(".nav-toggler").classList.remove("open");
}

// Sidebar links, the logo and any in-page button with class "go-section"
document.querySelectorAll('.nav li a, .logo a, a.go-section').forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();
        goTo(link.getAttribute("href").slice(1));
    });
});

/* ============================= Mobile Menu Toggle ============================= */
document.querySelector(".nav-toggler").addEventListener("click", () => {
    document.querySelector(".timtim").classList.toggle("open");
    document.querySelector(".nav-toggler").classList.toggle("open");
});

/* ============================= Portfolio Filter ============================= */
// A filter with no project behind it (e.g. nothing in progress) is hidden.
document.querySelectorAll(".filter-btn").forEach(btn => {
    const f = btn.dataset.filter;
    if (f !== "all" && !document.querySelector(`.portfolio-item[data-status="${f}"]`)) btn.hidden = true;
});
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;
        document.querySelectorAll(".portfolio-item").forEach(item => {
            item.classList.toggle("hidden", filter !== "all" && item.dataset.status !== filter);
        });
    });
});

/* ============================= Contact Form ============================= */
// The visitor never waits for the mail service: the form clears on click and the
// delivery goes on in the background. Web3Forms goes first; FormSubmit, which can take
// a minute to answer, is the second path.
// The text only says "delivered" after the service confirms it, and comes back if it fails.
// Without JavaScript the form still posts to the regular FormSubmit URL.
const contactForm = document.getElementById("contact-form");
const CONTACT_EMAIL = "luizgomescabral3@gmail.com";
const CONTACT_FIELDS = ["name", "email", "subject", "message"];
// Public by design: it only lets a page send messages to the owner's inbox
const WEB3FORMS_KEY = "";
let lastDelivery = 0;

// Opens the connection as soon as the visitor touches the form
contactForm.addEventListener("focusin", () => {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = WEB3FORMS_KEY ? "https://api.web3forms.com" : "https://formsubmit.co";
    link.crossOrigin = "anonymous";
    document.head.appendChild(link);
}, { once: true });

function showDeliveryError(status, payload, err) {
    const t = translations[currentLanguage];
    status.className = "form-status error";
    // A timeout does not mean the message was lost, so do not say it failed
    status.textContent = err.name === "TimeoutError"
        ? `${t["form.timeout"]} `
        : `${t["form.error"]} ${t["form.reason"]}: ${err.message}. `;

    // Second path: a regular form post, which does not depend on fetch
    const alternative = document.createElement("a");
    alternative.href = contactForm.action;
    alternative.textContent = t["form.alternative"];
    alternative.addEventListener("click", event => {
        event.preventDefault();
        const form = document.createElement("form");
        form.method = "POST";
        form.action = contactForm.action;
        payload.forEach((value, name) => {
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = name;
            input.value = value;
            form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
    });

    // Fallback: open the visitor's email app with the message already filled in
    const body = `${payload.get("message")}\n\n${payload.get("name")} <${payload.get("email")}>`;
    const link = document.createElement("a");
    link.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(payload.get("subject"))}&body=${encodeURIComponent(body)}`;
    link.textContent = `${t["form.fallback"]} (${CONTACT_EMAIL})`;
    status.append(alternative, " · ", link);
}

// FormData keeps this a "simple" request, so the browser needs no CORS preflight.
// keepalive lets it finish even if the visitor closes the page.
async function post(url, body, limit) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(new DOMException("timeout", "TimeoutError")), limit);
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Accept": "application/json" },
            body,
            keepalive: true,
            signal: controller.signal
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || String(result.success) !== "true") throw new Error(result.message || response.status);
    } finally {
        clearTimeout(timeout);
    }
}

async function deliver(payload) {
    if (WEB3FORMS_KEY) {
        const body = new FormData();
        body.append("access_key", WEB3FORMS_KEY);
        body.append("from_name", "Portfólio");
        CONTACT_FIELDS.forEach(name => body.append(name, payload.get(name)));
        try {
            await post("https://api.web3forms.com/submit", body, 15000);
            return;
        } catch (err) {
            console.warn("Web3Forms:", err);
        }
    }
    await post(contactForm.action.replace("formsubmit.co/", "formsubmit.co/ajax/"), payload, 60000);
}

contactForm.addEventListener("submit", async e => {
    e.preventDefault();
    const status = contactForm.querySelector(".form-status");
    const delivery = ++lastDelivery;
    const payload = new FormData(contactForm);
    payload.append("_replyto", payload.get("email"));

    contactForm.reset();
    status.className = "form-status sending";
    status.textContent = translations[currentLanguage]["form.sending"];

    // Only robots fill the hidden field
    if (payload.get("_honey")) return;
    try {
        await deliver(payload);
        if (delivery === lastDelivery) {
            status.className = "form-status ok";
            status.textContent = translations[currentLanguage]["form.success"];
        }
    } catch (err) {
        console.error("Contact form:", err);
        // Give the text back, unless the visitor has already started another message
        const fields = CONTACT_FIELDS.map(name => contactForm.elements[name]);
        if (fields.every(field => !field.value)) fields.forEach(field => { field.value = payload.get(field.name); });
        showDeliveryError(status, payload, err);
    }
});

/* ============================= Init ============================= */
applyLanguage();

// Open the section named in the URL (e.g. a link straight to #portfolio)
(function openFromHash() {
    const target = location.hash.slice(1);
    const index = Array.from(allSection).findIndex(section => section.id === target);
    if (index > 0) {
        allSection[activeSectionIndex].classList.remove("active");
        allSection[index].classList.add("active");
        activeSectionIndex = index;
        updateNav(target);
    }
})();
