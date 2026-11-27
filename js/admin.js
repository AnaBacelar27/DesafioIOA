/* ==========================================================================
   IOA | ITC São Luís — Painel administrativo (/admin)
   --------------------------------------------------------------------------
   Gerenciador de cursos/eventos, docentes, conteúdo da página inicial e
   inscrições. Protótipo sem servidor: tudo é gravado no localStorage do
   navegador via IOA_STORE (js/data.js). O acesso é simulado — não há
   autenticação real; em produção, substituir por login no backend.
   ========================================================================== */

(function () {
  "use strict";

  const I = window.IOA;
  const S = window.IOA_STORE;
  const F = window.IOA_FORMS;
  const D = I.DATA;
  const esc = I.esc;
  const app = document.getElementById("admin-app");

  /* Acesso de demonstração (não é segurança real) */
  const SESSION_KEY = "ioa-admin:sessao";
  const DEMO_USER = "admin";
  const DEMO_PASS = "ioa2026";

  /* ---------------------------------------------------------------
     Ícones extras do painel (traçados Lucide — licença ISC)
     --------------------------------------------------------------- */
  const EXTRA = {
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    "eye-off": '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><path d="M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><path d="M12 15V3"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><path d="M21 12H9"/>',
    layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    grip: '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
    "arrow-up": '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    "arrow-down": '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'
  };

  function ic(name, cls) {
    if (!EXTRA[name]) return I.icon(name, cls);
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + EXTRA[name] + "</svg>";
  }

  const COURSE_ICONS = ["microscope", "sparkles", "shield-check", "stethoscope", "smile", "camera", "users", "target", "layers", "award", "flask", "graduation-cap", "book-open", "lightbulb"];
  const STATUS_OPTS = [
    { v: "abertas", l: "Inscrições abertas" },
    { v: "em-breve", l: "Inscrições em breve" },
    { v: "encerradas", l: "Inscrições encerradas" }
  ];

  /* ---------------------------------------------------------------
     Utilitários
     --------------------------------------------------------------- */
  const copy = function (o) { return JSON.parse(JSON.stringify(o)); };

  function slugify(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "curso";
  }

  function uniqueId(base, list) {
    let id = base, n = 2;
    while (list.some(function (x) { return x.id === id; })) id = base + "-" + n++;
    return id;
  }

  function lines(v) {
    return String(v || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function options(list, sel) {
    return list.map(function (o) {
      const v = typeof o === "string" ? o : o.v;
      const l = typeof o === "string" ? o : o.l;
      return '<option value="' + esc(v) + '"' + (v === sel ? " selected" : "") + ">" + esc(l) + "</option>";
    }).join("");
  }

  function persist(msg) {
    try {
      S.save();
      if (msg) I.toast(msg);
      return true;
    } catch (e) {
      I.toast(e.message, "alert-circle");
      return false;
    }
  }

  function fmtDateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  }

  function profName(id) {
    const p = D.professores.find(function (x) { return x.id === id; });
    return p ? p.nome : "Sem docente";
  }

  /* Redimensiona a imagem enviada no navegador antes de guardar */
  function readImage(file, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) return reject(new Error("Selecione um arquivo de imagem (JPG, PNG ou WEBP)."));
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error("Não foi possível ler o arquivo.")); };
      reader.onload = function () {
        const im = new Image();
        im.onerror = function () { reject(new Error("Imagem inválida.")); };
        im.onload = function () {
          const max = opts.max || 1600;
          const scale = Math.min(1, max / Math.max(im.width, im.height));
          const cv = document.createElement("canvas");
          cv.width = Math.round(im.width * scale);
          cv.height = Math.round(im.height * scale);
          cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
          resolve(opts.png ? cv.toDataURL("image/png") : cv.toDataURL("image/jpeg", 0.82));
        };
        im.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function confirmDialog(o) {
    return new Promise(function (resolve) {
      let answered = false;
      I.modal.open({
        title: o.title,
        size: "sm",
        html:
          '<div class="modal__body"><p>' + o.text + "</p>" +
          '<div class="modal__foot" style="padding:1.5rem 0 0"><button type="button" class="btn btn--outline" data-close>Cancelar</button>' +
          '<button type="button" class="btn' + (o.danger ? " btn--danger" : "") + '" data-ok>' + esc(o.ok || "Confirmar") + "</button></div></div>",
        onOpen: function (el) {
          el.querySelector("[data-ok]").addEventListener("click", function () {
            answered = true;
            I.modal.close();
            resolve(true);
          });
          const obs = new MutationObserver(function () {
            if (!document.body.contains(el)) { obs.disconnect(); if (!answered) resolve(false); }
          });
          obs.observe(document.body, { childList: true });
        }
      });
    });
  }

  /* ---------------------------------------------------------------
     Acesso (simulado)
     --------------------------------------------------------------- */
  function isLogged() {
    try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { return false; }
  }

  function renderLogin() {
    document.title = "Entrar — Painel IOA | ITC São Luís";
    app.innerHTML =
      '<main class="adm-login">' +
      '<div class="adm-login__card">' +
      '<img src="' + I.url("assets/logos/ioa-itc-color.png") + '" alt="IOA | ITC São Luís" class="adm-login__logo" width="220" height="68">' +
      '<h1 class="h3">Painel administrativo</h1>' +
      '<p class="muted">Gerencie cursos, docentes e o conteúdo do site.</p>' +
      '<form id="adm-login" novalidate>' +
      '<div class="form-alert" role="alert"></div>' +
      '<div class="field"><label for="l-user">Usuário</label><input class="input" id="l-user" name="user" required autocomplete="username"></div>' +
      '<div class="field"><label for="l-pass">Senha</label><input class="input" id="l-pass" name="pass" type="password" required autocomplete="current-password"></div>' +
      '<button class="btn btn--block" type="submit">Entrar ' + ic("arrow-right", "icon-arrow") + "</button>" +
      "</form>" +
      '<div class="notice adm-login__hint">' + ic("info") + "<span><strong>Acesso de demonstração:</strong> usuário <code>" + DEMO_USER + "</code> e senha <code>" + DEMO_PASS + "</code>. Não há autenticação real neste protótipo.</span></div>" +
      '<a class="link-arrow adm-login__back" href="' + I.routes.home + '">' + ic("arrow-left") + " Voltar ao site</a>" +
      "</div></main>";
    const form = document.getElementById("adm-login");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!F.validate(form)) return;
      const v = F.serialize(form);
      if (v.user === DEMO_USER && v.pass === DEMO_PASS) {
        try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (err) { /* segue sem sessão */ }
        route();
      } else {
        const a = form.querySelector(".form-alert");
        a.textContent = "Usuário ou senha incorretos.";
        a.classList.add("is-visible");
      }
    });
    document.getElementById("l-user").focus();
  }

  /* ---------------------------------------------------------------
     Estrutura (menu lateral + área de conteúdo)
     --------------------------------------------------------------- */
  const SECTIONS = [
    { key: "painel", label: "Visão geral", icon: "layout" },
    { key: "cursos", label: "Cursos e eventos", icon: "calendar" },
    { key: "docentes", label: "Docentes", icon: "users" },
    { key: "pagina", label: "Página inicial", icon: "home" },
    { key: "inscricoes", label: "Inscrições", icon: "inbox" },
    { key: "dados", label: "Backup e dados", icon: "database" }
  ];

  function shell(active, title, actions, content, crumbs) {
    const nInsc = S.inscricoes().length;
    return (
      '<div class="adm">' +
      '<aside class="adm-side">' +
      '<a class="adm-side__brand" href="#/painel" aria-label="Painel — visão geral"><img src="' + I.url("assets/logos/ioa-itc-white.png") + '" alt="IOA | ITC São Luís" width="150" height="46"><span>Admin</span></a>' +
      '<nav class="adm-nav" aria-label="Seções do painel"><ul>' +
      SECTIONS.map(function (s) {
        const count = s.key === "cursos" ? D.cursos.length : s.key === "docentes" ? D.professores.length : s.key === "inscricoes" ? nInsc : null;
        return '<li><a href="#/' + s.key + '"' + (s.key === active ? ' aria-current="page"' : "") + ">" + ic(s.icon) + "<span>" + s.label + "</span>" +
          (count != null ? '<span class="adm-nav__count">' + count + "</span>" : "") + "</a></li>";
      }).join("") +
      "</ul></nav>" +
      '<div class="adm-side__foot">' +
      '<a href="' + I.routes.home + '" target="_blank" rel="noopener">' + ic("external-link") + "<span>Ver site</span></a>" +
      '<button type="button" data-logout>' + ic("log-out") + "<span>Sair</span></button>" +
      "</div></aside>" +
      '<main class="adm-main" id="conteudo">' +
      '<header class="adm-head">' +
      "<div>" + (crumbs ? '<p class="adm-crumbs">' + crumbs + "</p>" : "") + '<h1 class="adm-title">' + esc(title) + "</h1></div>" +
      '<div class="adm-head__actions">' + (actions || "") + "</div>" +
      "</header>" +
      '<div class="adm-body">' + content + "</div>" +
      '<p class="adm-foot">' + ic("info") + " Protótipo: as alterações ficam salvas somente neste navegador. Em produção, o painel gravaria em um servidor.</p>" +
      "</main></div>"
    );
  }

  function mount(html) {
    app.innerHTML = html;
    I.refresh(app);
    app.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
    const lo = app.querySelector("[data-logout]");
    if (lo) lo.addEventListener("click", function () {
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* ok */ }
      location.hash = "";
      renderLogin();
    });
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------------
     Visão geral
     --------------------------------------------------------------- */
  function viewPainel() {
    const cursos = D.cursos;
    const publicados = cursos.filter(function (c) { return c.publicado !== false; });
    const abertos = publicados.filter(function (c) { return I.courseStatus(c).canEnroll; });
    let cap = 0, fil = 0;
    publicados.forEach(function (c) { cap += c.vagas.capacidade; fil += Math.min(c.vagas.preenchidas, c.vagas.capacidade); });
    const insc = S.inscricoes();
    const receita = publicados.reduce(function (t, c) { return t + c.preco * Math.min(c.vagas.preenchidas, c.vagas.capacidade); }, 0);
    const prox = publicados.filter(function (c) { return I.parseDate(c.dataInicio) >= I.today(); })
      .sort(function (a, b) { return a.dataInicio.localeCompare(b.dataInicio); }).slice(0, 5);

    const kpi = function (k, v, sub, icn) {
      return '<div class="adm-kpi">' + ic(icn) + '<span class="adm-kpi__k">' + k + '</span><strong class="adm-kpi__v">' + v + "</strong>" + (sub ? '<span class="adm-kpi__s">' + sub + "</span>" : "") + "</div>";
    };

    const content =
      '<div class="adm-kpis">' +
      kpi("Cursos publicados", publicados.length, (cursos.length - publicados.length) + " rascunho(s)", "calendar") +
      kpi("Com inscrições abertas", abertos.length, "de " + publicados.length + " publicados", "ticket") +
      kpi("Ocupação geral", (cap ? Math.round(fil / cap * 100) : 0) + "%", fil + " de " + cap + " vagas", "users") +
      kpi("Receita prevista*", I.money(receita), "vagas ocupadas × valor", "credit-card") +
      "</div>" +
      '<div class="adm-grid-2">' +
      '<section class="adm-card"><div class="adm-card__head"><h2 class="h4">Próximos eventos</h2><a class="link-arrow" href="#/cursos">Ver todos ' + ic("arrow-right") + "</a></div>" +
      (prox.length ? '<ul class="adm-upcoming">' + prox.map(function (c) {
        const d = I.parseDate(c.dataInicio);
        return '<li><a href="#/cursos/' + encodeURIComponent(c.id) + '">' +
          '<span class="adm-date"><strong>' + String(d.getDate()).padStart(2, "0") + "</strong>" + d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") + "</span>" +
          '<span class="adm-upcoming__body"><strong>' + esc(c.titulo) + '</strong><span class="small muted">' + esc(profName(c.professorId)) + " · " + esc(c.modalidade) + "</span>" + I.occupancyHTML(c) + "</span></a></li>";
      }).join("") + "</ul>" : '<p class="muted">Nenhum evento futuro publicado.</p>') +
      "</section>" +
      '<section class="adm-card"><div class="adm-card__head"><h2 class="h4">Últimas inscrições</h2><a class="link-arrow" href="#/inscricoes">Ver todas ' + ic("arrow-right") + "</a></div>" +
      (insc.length ? '<ul class="adm-list">' + insc.slice(0, 5).map(function (r) {
        return "<li><strong>" + esc(r.nome) + '</strong><span class="small muted">' + esc(r.cursoTitulo) + " · " + fmtDateTime(r.criadoEm) + "</span></li>";
      }).join("") + "</ul>" : '<div class="adm-empty">' + ic("inbox") + "<p>Nenhuma inscrição ainda. As pré-inscrições feitas no site aparecem aqui.</p></div>") +
      '<h2 class="h4" style="margin-top:2rem">Atalhos</h2>' +
      '<div class="adm-shortcuts">' +
      '<a class="adm-shortcut" href="#/cursos/novo">' + ic("plus") + "Novo curso</a>" +
      '<a class="adm-shortcut" href="#/pagina">' + ic("home") + "Editar página</a>" +
      '<a class="adm-shortcut" href="#/docentes">' + ic("users") + "Docentes</a>" +
      "</div></section></div>" +
      '<p class="small muted" style="margin-top:1rem">* Estimativa com os dados demonstrativos.</p>';

    mount(shell("painel", "Visão geral", '<a class="btn btn--sm" href="#/cursos/novo">' + ic("plus") + "Novo curso</a>", content));
  }

  /* ---------------------------------------------------------------
     Cursos — lista
     --------------------------------------------------------------- */
  const listState = { q: "", st: "", ordem: "data" };

  function statusKey(c) {
    if (c.publicado === false) return "rascunho";
    const st = I.courseStatus(c);
    if (st.canEnroll) return "abertas";
    return st.key; // closed | soon | sold
  }

  function statusPill(c) {
    if (c.publicado === false) return '<span class="badge badge--draft">Rascunho</span>';
    return I.statusBadge(I.courseStatus(c));
  }

  function viewCursos() {
    const content =
      '<div class="adm-toolbar">' +
      '<label class="adm-search">' + ic("search") + '<span class="sr-only">Buscar curso</span><input class="input" type="search" id="f-q" placeholder="Buscar por título, categoria ou docente" value="' + esc(listState.q) + '"></label>' +
      '<select class="select" id="f-st" aria-label="Filtrar por situação">' + options([
        { v: "", l: "Todas as situações" }, { v: "abertas", l: "Inscrições abertas" }, { v: "sold", l: "Esgotados" },
        { v: "soon", l: "Em breve" }, { v: "closed", l: "Encerrados" }, { v: "rascunho", l: "Rascunhos" }
      ], listState.st) + "</select>" +
      '<select class="select" id="f-ordem" aria-label="Ordenar">' + options([
        { v: "data", l: "Data do evento" }, { v: "titulo", l: "Título (A–Z)" }, { v: "ocupacao", l: "Maior ocupação" }
      ], listState.ordem) + "</select>" +
      "</div>" +
      '<div class="adm-table-wrap"><table class="adm-table"><thead><tr>' +
      '<th scope="col">Curso</th><th scope="col">Data</th><th scope="col">Docente</th><th scope="col">Vagas</th><th scope="col">Valor</th><th scope="col">Situação</th><th scope="col"><span class="sr-only">Ações</span></th>' +
      '</tr></thead><tbody id="cursos-rows"></tbody></table></div>';

    mount(shell("cursos", "Cursos e eventos", '<a class="btn btn--sm" href="#/cursos/novo">' + ic("plus") + "Novo curso</a>", content));

    const tbody = document.getElementById("cursos-rows");
    function render() {
      const q = listState.q.toLowerCase();
      let list = D.cursos.filter(function (c) {
        if (listState.st && statusKey(c) !== listState.st) return false;
        if (!q) return true;
        return (c.titulo + " " + c.categoria + " " + profName(c.professorId)).toLowerCase().indexOf(q) >= 0;
      });
      list = list.slice().sort(function (a, b) {
        if (listState.ordem === "titulo") return a.titulo.localeCompare(b.titulo, "pt-BR");
        if (listState.ordem === "ocupacao") return I.occupancy(b).pct - I.occupancy(a).pct;
        return a.dataInicio.localeCompare(b.dataInicio);
      });
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="7"><div class="adm-empty">' + ic("search") + "<p>Nenhum curso encontrado.</p></div></td></tr>";
        return;
      }
      tbody.innerHTML = list.map(function (c) {
        const o = I.occupancy(c);
        const pic = c.imagem && c.imagem.src;
        return '<tr data-id="' + esc(c.id) + '">' +
          '<td><div class="adm-course">' +
          '<span class="adm-thumb' + (pic ? "" : " adm-thumb--icon") + '">' + (pic ? '<img src="' + I.img(pic) + '" alt="">' : I.icon(c.icone || "image")) + "</span>" +
          '<span><a class="adm-course__title" href="#/cursos/' + encodeURIComponent(c.id) + '">' + esc(c.titulo) + "</a>" +
          '<span class="small muted">' + esc(c.categoria) + " · " + esc(c.modalidade) + (c.destaque ? ' · <span class="adm-star">' + ic("star") + "Destaque</span>" : "") + "</span></span>" +
          "</div></td>" +
          '<td class="nowrap">' + esc(I.fmtRange(c.dataInicio, c.dataFim)) + "</td>" +
          '<td class="adm-td-prof">' + esc(profName(c.professorId)) + "</td>" +
          '<td><div class="adm-occ"><span>' + o.preenchidas + "/" + o.capacidade + '</span><span class="adm-occ__bar" data-state="' + o.faixa.chave + '"><span style="width:' + o.pct.toFixed(1) + '%"></span></span></div></td>' +
          '<td class="nowrap">' + I.money(c.preco) + "</td>" +
          "<td>" + statusPill(c) + "</td>" +
          '<td><div class="adm-actions">' +
          '<a class="adm-icon-btn" href="#/cursos/' + encodeURIComponent(c.id) + '" title="Editar" aria-label="Editar ' + esc(c.titulo) + '">' + ic("pencil") + "</a>" +
          '<button type="button" class="adm-icon-btn" data-act="publicar" title="' + (c.publicado === false ? "Publicar" : "Despublicar (rascunho)") + '" aria-label="' + (c.publicado === false ? "Publicar " : "Despublicar ") + esc(c.titulo) + '">' + ic(c.publicado === false ? "eye-off" : "eye") + "</button>" +
          '<button type="button" class="adm-icon-btn" data-act="duplicar" title="Duplicar" aria-label="Duplicar ' + esc(c.titulo) + '">' + ic("copy") + "</button>" +
          '<button type="button" class="adm-icon-btn adm-icon-btn--danger" data-act="excluir" title="Excluir" aria-label="Excluir ' + esc(c.titulo) + '">' + ic("trash") + "</button>" +
          "</div></td></tr>";
      }).join("");
    }
    render();

    document.getElementById("f-q").addEventListener("input", function (e) { listState.q = e.target.value.trim(); render(); });
    document.getElementById("f-st").addEventListener("change", function (e) { listState.st = e.target.value; render(); });
    document.getElementById("f-ordem").addEventListener("change", function (e) { listState.ordem = e.target.value; render(); });

    tbody.addEventListener("click", function (e) {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const id = b.closest("tr").dataset.id;
      const c = D.cursos.find(function (x) { return x.id === id; });
      if (!c) return;
      if (b.dataset.act === "publicar") {
        c.publicado = c.publicado === false ? true : false;
        if (persist(c.publicado ? "Curso publicado no site." : "Curso movido para rascunho.")) viewCursos();
      } else if (b.dataset.act === "duplicar") {
        const n = copy(c);
        n.id = uniqueId(c.id + "-copia", D.cursos);
        n.titulo = c.titulo + " (cópia)";
        n.publicado = false;
        n.destaque = false;
        n.vagas.preenchidas = 0;
        D.cursos.push(n);
        if (persist("Cópia criada como rascunho.")) location.hash = "#/cursos/" + encodeURIComponent(n.id);
      } else if (b.dataset.act === "excluir") {
        confirmDialog({ title: "Excluir curso", text: "Excluir <strong>" + esc(c.titulo) + "</strong>? Ele sairá do site imediatamente. Você pode restaurar os dados padrão em “Backup e dados”.", ok: "Excluir", danger: true })
          .then(function (ok) {
            if (!ok) return;
            D.cursos = D.cursos.filter(function (x) { return x.id !== id; });
            if (persist("Curso excluído.")) viewCursos();
          });
      }
    });
  }

  /* ---------------------------------------------------------------
     Cursos — editor
     --------------------------------------------------------------- */
  function blankCourse() {
    const d = new Date();
    d.setMonth(d.getMonth() + 2);
    const iso = d.toISOString().slice(0, 10);
    return {
      id: "", publicado: false, destaque: false, demo: true,
      titulo: "", categoria: D.config.categorias[0], modalidade: "Presencial",
      cargaHoraria: 16, dataInicio: iso, dataFim: iso, horario: "08:00 às 18:00", local: "Clínica IOA — São Luís",
      preco: 1500, parcelas: 6, vagas: { capacidade: 20, preenchidas: 0 }, status: "abertas",
      imagem: D.imagens.clinica, icone: "sparkles",
      resumo: "", sobre: "", problema: "", publico: "", prerequisitos: "",
      conhecimentos: [], aprendizado: [], ementa: [],
      professorId: D.professores[0] ? D.professores[0].id : "",
      materiais: [{ nome: "Apostila", icone: "book-open" }],
      certificacao: { oferece: true, criterios: "Frequência mínima de 75%.", emissor: "IOA | ITC São Luís (a confirmar)" }
    };
  }

  const PHOTO_OPTS = function () {
    return Object.keys(D.imagens).map(function (k) { return { key: k, src: D.imagens[k].src, alt: D.imagens[k].alt }; });
  };

  function coverPicker(c) {
    const cur = c.imagem && c.imagem.src;
    const presets = PHOTO_OPTS();
    const isUpload = cur && !presets.some(function (p) { return p.src === cur; });
    return (
      '<div class="adm-picker" role="radiogroup" aria-label="Imagem de capa">' +
      presets.map(function (p) {
        return '<label class="adm-pick"><input type="radio" name="capa" value="' + esc(p.src) + '"' + (cur === p.src ? " checked" : "") + '><img src="' + I.img(p.src) + '" alt=""><span>' + esc(p.alt.split(" com ")[0]) + "</span></label>";
      }).join("") +
      (isUpload ? '<label class="adm-pick"><input type="radio" name="capa" value="' + esc(cur) + '" checked><img src="' + cur + '" alt=""><span>Foto enviada</span></label>' : "") +
      '<label class="adm-pick adm-pick--icon"><input type="radio" name="capa" value=""' + (!cur ? " checked" : "") + '><span class="adm-pick__icon">' + I.icon(c.icone || "sparkles") + "</span><span>Só ícone</span></label>" +
      '<label class="adm-pick adm-pick--upload"><input type="file" accept="image/*" data-upload="capa" class="sr-only"><span class="adm-pick__icon">' + ic("upload") + "</span><span>Enviar foto</span></label>" +
      "</div>"
    );
  }

  function moduleRow(m, i) {
    m = m || { titulo: "", horas: 4, descricao: "", conteudos: [] };
    return (
      '<div class="adm-module" data-module>' +
      '<div class="adm-module__head"><span class="adm-module__n">Módulo ' + (i + 1) + "</span>" +
      '<div class="adm-actions">' +
      '<button type="button" class="adm-icon-btn" data-mod="up" aria-label="Mover módulo para cima">' + ic("arrow-up") + "</button>" +
      '<button type="button" class="adm-icon-btn" data-mod="down" aria-label="Mover módulo para baixo">' + ic("arrow-down") + "</button>" +
      '<button type="button" class="adm-icon-btn adm-icon-btn--danger" data-mod="del" aria-label="Remover módulo">' + ic("trash") + "</button>" +
      "</div></div>" +
      '<div class="form-grid">' +
      '<div class="field"><label>Título do módulo</label><input class="input" data-m="titulo" value="' + esc(m.titulo) + '"></div>' +
      '<div class="field"><label>Horas</label><input class="input" type="number" min="0" data-m="horas" value="' + esc(m.horas) + '"></div>' +
      '<div class="field span-2"><label>Descrição</label><input class="input" data-m="descricao" value="' + esc(m.descricao) + '"></div>' +
      '<div class="field span-2"><label>Conteúdos <span class="field__hint">(um por linha)</span></label><textarea class="textarea textarea--sm" data-m="conteudos">' + esc((m.conteudos || []).join("\n")) + "</textarea></div>" +
      "</div></div>"
    );
  }

  function viewCurso(id) {
    const isNew = id === "novo";
    const orig = isNew ? null : D.cursos.find(function (c) { return c.id === id; });
    if (!isNew && !orig) {
      mount(shell("cursos", "Curso não encontrado", "", '<div class="adm-empty">' + ic("search") + '<p>Este curso não existe mais.</p><a class="btn" href="#/cursos">Voltar aos cursos</a></div>'));
      return;
    }
    const c = isNew ? blankCourse() : copy(orig);
    let dirty = false;

    const profOpts = [{ v: "", l: "Sem docente definido" }].concat(D.professores.map(function (p) { return { v: p.id, l: p.nome }; }));

    const content =
      '<form id="curso-form" class="adm-editor" novalidate>' +
      '<div class="adm-editor__main">' +
      '<div class="form-alert" role="alert"></div>' +

      '<section class="adm-card"><h2 class="adm-card__title">Informações principais</h2><div class="form-grid">' +
      '<div class="field span-2"><label for="c-titulo">Título do curso <span class="req">*</span></label><input class="input" id="c-titulo" name="titulo" required value="' + esc(c.titulo) + '" placeholder="Ex.: Imersão em Harmonização Orofacial"></div>' +
      '<div class="field"><label for="c-cat">Especialidade</label><select class="select" id="c-cat" name="categoria">' + options(D.config.categorias, c.categoria) + "</select></div>" +
      '<div class="field"><label for="c-mod">Modalidade</label><select class="select" id="c-mod" name="modalidade">' + options(D.config.modalidades, c.modalidade) + "</select></div>" +
      '<div class="field span-2"><label for="c-resumo">Resumo <span class="field__hint">(aparece no card e no topo da página)</span></label><textarea class="textarea textarea--sm" id="c-resumo" name="resumo" maxlength="260">' + esc(c.resumo) + "</textarea></div>" +
      "</div></section>" +

      '<section class="adm-card"><h2 class="adm-card__title">Agenda e local</h2><div class="form-grid">' +
      '<div class="field"><label for="c-ini">Início <span class="req">*</span></label><input class="input" type="date" id="c-ini" name="dataInicio" required value="' + esc(c.dataInicio) + '"></div>' +
      '<div class="field"><label for="c-fim">Término <span class="req">*</span></label><input class="input" type="date" id="c-fim" name="dataFim" required value="' + esc(c.dataFim) + '"></div>' +
      '<div class="field"><label for="c-hor">Horário</label><input class="input" id="c-hor" name="horario" value="' + esc(c.horario) + '"></div>' +
      '<div class="field"><label for="c-ch">Carga horária (h) <span class="req">*</span></label><input class="input" type="number" min="1" id="c-ch" name="cargaHoraria" required value="' + esc(c.cargaHoraria) + '"></div>' +
      '<div class="field span-2"><label for="c-local">Local</label><input class="input" id="c-local" name="local" value="' + esc(c.local) + '"></div>' +
      "</div></section>" +

      '<section class="adm-card"><h2 class="adm-card__title">Vagas e investimento</h2><div class="form-grid form-grid--4">' +
      '<div class="field"><label for="c-cap">Total de vagas <span class="req">*</span></label><input class="input" type="number" min="1" id="c-cap" name="capacidade" required value="' + esc(c.vagas.capacidade) + '"></div>' +
      '<div class="field"><label for="c-pre">Vagas ocupadas</label><input class="input" type="number" min="0" id="c-pre" name="preenchidas" value="' + esc(c.vagas.preenchidas) + '"></div>' +
      '<div class="field"><label for="c-preco">Valor (R$) <span class="req">*</span></label><input class="input" type="number" min="0" step="10" id="c-preco" name="preco" required value="' + esc(c.preco) + '"></div>' +
      '<div class="field"><label for="c-parc">Parcelas</label><input class="input" type="number" min="1" max="24" id="c-parc" name="parcelas" value="' + esc(c.parcelas) + '"></div>' +
      "</div></section>" +

      '<section class="adm-card"><h2 class="adm-card__title">Capa e docente</h2>' +
      '<div class="field"><span class="label">Imagem de capa</span>' + coverPicker(c) + "</div>" +
      '<div class="form-grid" style="margin-top:1.5rem">' +
      '<div class="field"><label for="c-icone">Ícone (usado sem foto)</label><select class="select" id="c-icone" name="icone">' + options(COURSE_ICONS, c.icone) + "</select></div>" +
      '<div class="field"><label for="c-prof">Docente responsável</label><select class="select" id="c-prof" name="professorId">' + options(profOpts, c.professorId || "") + "</select></div>" +
      "</div></section>" +

      '<section class="adm-card"><h2 class="adm-card__title">Página do curso</h2><div class="form-grid">' +
      '<div class="field span-2"><label for="c-sobre">Sobre o curso</label><textarea class="textarea" id="c-sobre" name="sobre">' + esc(c.sobre) + "</textarea></div>" +
      '<div class="field span-2"><label for="c-prob">Por que fazer</label><textarea class="textarea textarea--sm" id="c-prob" name="problema">' + esc(c.problema) + "</textarea></div>" +
      '<div class="field"><label for="c-pub">Público-alvo</label><textarea class="textarea textarea--sm" id="c-pub" name="publico">' + esc(c.publico) + "</textarea></div>" +
      '<div class="field"><label for="c-req">Pré-requisitos</label><textarea class="textarea textarea--sm" id="c-req" name="prerequisitos">' + esc(c.prerequisitos) + "</textarea></div>" +
      '<div class="field"><label for="c-apr">O que você vai aprender <span class="field__hint">(um por linha)</span></label><textarea class="textarea" id="c-apr" name="aprendizado">' + esc((c.aprendizado || []).join("\n")) + "</textarea></div>" +
      '<div class="field"><label for="c-con">Temas abordados <span class="field__hint">(um por linha)</span></label><textarea class="textarea" id="c-con" name="conhecimentos">' + esc((c.conhecimentos || []).join("\n")) + "</textarea></div>" +
      "</div></section>" +

      '<section class="adm-card"><div class="adm-card__head"><h2 class="adm-card__title">Programa (módulos)</h2><button type="button" class="btn btn--outline btn--sm" data-add-module>' + ic("plus") + "Módulo</button></div>" +
      '<div id="modules">' + (c.ementa || []).map(moduleRow).join("") + "</div>" +
      '<p class="small muted" id="modules-empty"' + ((c.ementa || []).length ? " hidden" : "") + ">Nenhum módulo cadastrado.</p>" +
      "</section>" +

      '<section class="adm-card"><h2 class="adm-card__title">Certificação</h2><div class="form-grid">' +
      '<label class="checkbox span-2"><input type="checkbox" name="certOferece"' + (c.certificacao && c.certificacao.oferece ? " checked" : "") + "><span>Emite certificado</span></label>" +
      '<div class="field"><label for="c-crit">Critérios</label><input class="input" id="c-crit" name="certCriterios" value="' + esc(c.certificacao ? c.certificacao.criterios : "") + '"></div>' +
      '<div class="field"><label for="c-emi">Emissor</label><input class="input" id="c-emi" name="certEmissor" value="' + esc(c.certificacao ? c.certificacao.emissor : "") + '"></div>' +
      "</div></section>" +
      "</div>" +

      '<aside class="adm-editor__side">' +
      '<section class="adm-card adm-publish"><h2 class="adm-card__title">Publicação</h2>' +
      '<label class="adm-switch"><input type="checkbox" name="publicado"' + (c.publicado !== false ? " checked" : "") + '><span class="adm-switch__ui"></span><span><strong>Publicado no site</strong><small>Desligado = rascunho</small></span></label>' +
      '<label class="adm-switch"><input type="checkbox" name="destaque"' + (c.destaque ? " checked" : "") + '><span class="adm-switch__ui"></span><span><strong>Destaque na página inicial</strong><small>Até 4 cursos aparecem</small></span></label>' +
      '<div class="field"><label for="c-status">Inscrições</label><select class="select" id="c-status" name="status">' + options(STATUS_OPTS, c.status) + "</select></div>" +
      '<div class="adm-publish__btns"><button type="submit" class="btn btn--block">' + ic("check") + (isNew ? "Criar curso" : "Salvar alterações") + "</button>" +
      (isNew ? "" : '<a class="btn btn--outline btn--block" href="' + I.routes.curso(c.id) + '" target="_blank" rel="noopener">' + ic("external-link") + "Ver no site</a>") +
      "</div>" +
      '<p class="small muted adm-dirty" hidden>' + ic("alert-circle") + " Alterações não salvas</p>" +
      "</section>" +
      '<section class="adm-preview"><p class="adm-preview__label">Pré-visualização do card</p><div id="card-preview"></div></section>' +
      (isNew ? "" : '<button type="button" class="adm-danger-link" data-delete>' + ic("trash") + "Excluir este curso</button>") +
      "</aside>" +
      "</form>";

    const crumbs = '<a href="#/cursos">Cursos e eventos</a> / ' + (isNew ? "Novo" : "Editar");
    mount(shell("cursos", isNew ? "Novo curso" : c.titulo, '<a class="btn btn--outline btn--sm" href="#/cursos">' + ic("arrow-left") + "Voltar</a>", content, crumbs));

    const form = document.getElementById("curso-form");
    const modules = document.getElementById("modules");
    F.liveValidation(form);

    function readForm() {
      const v = form.elements;
      const n = copy(c);
      n.titulo = v.titulo.value.trim();
      n.categoria = v.categoria.value;
      n.modalidade = v.modalidade.value;
      n.resumo = v.resumo.value.trim();
      n.dataInicio = v.dataInicio.value;
      n.dataFim = v.dataFim.value || v.dataInicio.value;
      n.horario = v.horario.value.trim();
      n.cargaHoraria = Number(v.cargaHoraria.value) || 0;
      n.local = v.local.value.trim();
      n.vagas = { capacidade: Number(v.capacidade.value) || 0, preenchidas: Number(v.preenchidas.value) || 0 };
      n.preco = Number(v.preco.value) || 0;
      n.parcelas = Math.max(1, Number(v.parcelas.value) || 1);
      const capa = form.querySelector('input[name="capa"]:checked');
      const src = capa ? capa.value : "";
      if (!src) n.imagem = null;
      else {
        const preset = PHOTO_OPTS().find(function (p) { return p.src === src; });
        n.imagem = preset ? copy(D.imagens[preset.key]) : { src: src, alt: n.titulo || "Imagem do curso" };
      }
      n.icone = v.icone.value;
      n.professorId = v.professorId.value;
      n.sobre = v.sobre.value.trim();
      n.problema = v.problema.value.trim();
      n.publico = v.publico.value.trim();
      n.prerequisitos = v.prerequisitos.value.trim();
      n.aprendizado = lines(v.aprendizado.value);
      n.conhecimentos = lines(v.conhecimentos.value);
      n.ementa = Array.prototype.map.call(modules.querySelectorAll("[data-module]"), function (m) {
        const g = function (k) { return m.querySelector('[data-m="' + k + '"]').value; };
        return { titulo: g("titulo").trim(), horas: Number(g("horas")) || 0, descricao: g("descricao").trim(), conteudos: lines(g("conteudos")) };
      }).filter(function (m) { return m.titulo; });
      n.certificacao = { oferece: v.certOferece.checked, criterios: v.certCriterios.value.trim(), emissor: v.certEmissor.value.trim() };
      n.publicado = v.publicado.checked;
      n.destaque = v.destaque.checked;
      n.status = v.status.value;
      return n;
    }

    const preview = document.getElementById("card-preview");
    function renderPreview() {
      const n = readForm();
      if (!n.titulo) n.titulo = "Título do curso";
      if (!n.vagas.capacidade) n.vagas.capacidade = 1;
      preview.innerHTML = I.courseCard(n);
      preview.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
      preview.querySelectorAll(".occupancy__fill").forEach(function (b) { b.style.width = b.dataset.pct + "%"; });
      preview.querySelectorAll("a").forEach(function (a) { a.setAttribute("tabindex", "-1"); a.addEventListener("click", function (e) { e.preventDefault(); }); });
    }
    renderPreview();

    let t;
    function changed() {
      dirty = true;
      form.querySelector(".adm-dirty").hidden = false;
      clearTimeout(t);
      t = setTimeout(renderPreview, 150);
    }
    form.addEventListener("input", changed);
    form.addEventListener("change", changed);

    function renumber() {
      modules.querySelectorAll(".adm-module__n").forEach(function (el, i) { el.textContent = "Módulo " + (i + 1); });
      document.getElementById("modules-empty").hidden = modules.children.length > 0;
    }
    form.querySelector("[data-add-module]").addEventListener("click", function () {
      modules.insertAdjacentHTML("beforeend", moduleRow(null, modules.children.length));
      renumber();
      modules.lastElementChild.querySelector("input").focus();
      changed();
    });
    modules.addEventListener("click", function (e) {
      const b = e.target.closest("[data-mod]");
      if (!b) return;
      const row = b.closest("[data-module]");
      if (b.dataset.mod === "del") row.remove();
      if (b.dataset.mod === "up" && row.previousElementSibling) row.parentNode.insertBefore(row, row.previousElementSibling);
      if (b.dataset.mod === "down" && row.nextElementSibling) row.parentNode.insertBefore(row.nextElementSibling, row);
      renumber();
      changed();
    });

    form.querySelector('[data-upload="capa"]').addEventListener("change", function (e) {
      const file = e.target.files[0];
      readImage(file, { max: 1600 }).then(function (data) {
        const picker = form.querySelector(".adm-picker");
        const prev = picker.querySelector("[data-uploaded]");
        if (prev) prev.remove();
        picker.querySelector(".adm-pick--icon").insertAdjacentHTML("beforebegin",
          '<label class="adm-pick" data-uploaded><input type="radio" name="capa" value="' + data + '" checked><img src="' + data + '" alt=""><span>Foto enviada</span></label>');
        changed();
      }).catch(function (err) { I.toast(err.message, "alert-circle"); });
      e.target.value = "";
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const ok = F.validate(form, function () {
        const errs = [];
        const n = readForm();
        if (n.dataFim < n.dataInicio) errs.push({ name: "dataFim", msg: "O término deve ser igual ou posterior ao início." });
        if (n.vagas.preenchidas > n.vagas.capacidade) errs.push({ name: "preenchidas", msg: "Não pode passar do total de vagas." });
        if (n.vagas.capacidade < 1) errs.push({ name: "capacidade", msg: "Informe ao menos 1 vaga." });
        return errs;
      });
      if (!ok) return;
      const n = readForm();
      if (isNew) {
        n.id = uniqueId(slugify(n.titulo), D.cursos);
        D.cursos.push(n);
      } else {
        const idx = D.cursos.findIndex(function (x) { return x.id === c.id; });
        D.cursos[idx] = n;
      }
      if (persist(isNew ? "Curso criado." : "Alterações salvas.")) {
        dirty = false;
        guard = null;
        if (isNew) location.hash = "#/cursos/" + encodeURIComponent(n.id);
        else viewCurso(n.id);
      }
    });

    const del = form.querySelector("[data-delete]");
    if (del) del.addEventListener("click", function () {
      confirmDialog({ title: "Excluir curso", text: "Excluir <strong>" + esc(c.titulo) + "</strong>? Ele sairá do site imediatamente.", ok: "Excluir", danger: true })
        .then(function (ok) {
          if (!ok) return;
          D.cursos = D.cursos.filter(function (x) { return x.id !== c.id; });
          if (persist("Curso excluído.")) { dirty = false; guard = null; location.hash = "#/cursos"; }
        });
    });

    guard = function () { return dirty; };
  }

  /* ---------------------------------------------------------------
     Docentes
     --------------------------------------------------------------- */
  function viewDocentes() {
    const content =
      '<div class="adm-profs">' +
      D.professores.map(function (p) {
        const n = D.cursos.filter(function (c) { return c.professorId === p.id; }).length;
        return '<article class="adm-prof">' +
          '<div class="adm-prof__photo">' + (p.foto ? '<img src="' + I.img(p.foto) + '" alt="' + esc(p.nome) + '">' : '<span class="adm-prof__initials">' + esc(p.iniciais) + "</span>") + "</div>" +
          '<div class="adm-prof__body"><h2 class="h4">' + esc(p.nome) + '</h2><p class="small muted">' + esc(p.titulo) + "</p>" +
          '<p class="small">' + n + " curso(s) vinculado(s)" + (p.curriculoPendente ? ' · <span class="adm-warn">currículo pendente</span>' : "") + "</p>" +
          '<div class="adm-prof__actions"><button type="button" class="btn btn--outline btn--sm" data-edit="' + esc(p.id) + '">' + ic("pencil") + "Editar</button>" +
          '<button type="button" class="adm-icon-btn adm-icon-btn--danger" data-del="' + esc(p.id) + '" aria-label="Remover ' + esc(p.nome) + '">' + ic("trash") + "</button></div></div>" +
          "</article>";
      }).join("") +
      '<button type="button" class="adm-prof adm-prof--add" data-new>' + ic("plus") + "<span>Adicionar docente</span></button>" +
      "</div>";
    mount(shell("docentes", "Docentes", '<button type="button" class="btn btn--sm" data-new>' + ic("plus") + "Novo docente</button>", content));
  }

  /* Delegação única: só age na tela de docentes */
  app.addEventListener("click", function (e) {
    if (location.hash.indexOf("#/docentes") === 0) onDocClick(e);
  });

  function onDocClick(e) {
    const ed = e.target.closest("[data-edit]");
    const nw = e.target.closest("[data-new]");
    const dl = e.target.closest("[data-del]");
    if (ed) editDocente(D.professores.find(function (p) { return p.id === ed.dataset.edit; }));
    if (nw) editDocente(null);
    if (dl) {
      const p = D.professores.find(function (x) { return x.id === dl.dataset.del; });
      const n = D.cursos.filter(function (c) { return c.professorId === p.id; }).length;
      confirmDialog({ title: "Remover docente", text: "Remover <strong>" + esc(p.nome) + "</strong>?" + (n ? " " + n + " curso(s) ficarão sem docente definido." : ""), ok: "Remover", danger: true })
        .then(function (ok) {
          if (!ok) return;
          D.professores = D.professores.filter(function (x) { return x.id !== p.id; });
          D.cursos.forEach(function (c) { if (c.professorId === p.id) c.professorId = ""; });
          if (persist("Docente removido.")) viewDocentes();
        });
    }
  }

  function editDocente(p) {
    const isNew = !p;
    const d = isNew ? { id: "", demo: false, curriculoPendente: true, nome: "", iniciais: "", titulo: "Docente IOA | ITC São Luís", formacao: "", especializacoes: [], experiencia: "", bio: "", linkedin: "", foto: "" } : copy(p);
    let foto = d.foto;
    const html =
      '<form class="modal__body" id="prof-form" novalidate>' +
      '<div class="adm-prof-edit">' +
      '<div class="adm-prof-edit__photo"><div class="adm-prof__photo" id="prof-photo">' + (foto ? '<img src="' + I.img(foto) + '" alt="">' : '<span class="adm-prof__initials">' + esc(d.iniciais || "?") + "</span>") + "</div>" +
      '<label class="btn btn--outline btn--sm">' + ic("upload") + 'Trocar foto<input type="file" accept="image/*" class="sr-only" id="prof-file"></label>' +
      '<button type="button" class="adm-link" id="prof-nofoto">Remover foto</button>' +
      '<p class="field__hint">Use PNG com fundo transparente (recorte) para o efeito no canto das capas.</p></div>' +
      '<div class="form-grid">' +
      '<div class="field span-2"><label for="p-nome">Nome <span class="req">*</span></label><input class="input" id="p-nome" name="nome" required value="' + esc(d.nome) + '" placeholder="Ex.: Profa. Dra. Nome Sobrenome"></div>' +
      '<div class="field span-2"><label for="p-tit">Título / cargo</label><input class="input" id="p-tit" name="titulo" value="' + esc(d.titulo) + '"></div>' +
      '<div class="field span-2"><label for="p-form">Formação</label><input class="input" id="p-form" name="formacao" value="' + esc(d.formacao) + '"></div>' +
      '<div class="field span-2"><label for="p-exp">Experiência</label><input class="input" id="p-exp" name="experiencia" value="' + esc(d.experiencia) + '"></div>' +
      '<div class="field span-2"><label for="p-esp">Especializações <span class="field__hint">(uma por linha)</span></label><textarea class="textarea textarea--sm" id="p-esp" name="especializacoes">' + esc((d.especializacoes || []).join("\n")) + "</textarea></div>" +
      '<div class="field span-2"><label for="p-bio">Minibiografia</label><textarea class="textarea textarea--sm" id="p-bio" name="bio">' + esc(d.bio) + "</textarea></div>" +
      '<div class="field span-2"><label for="p-in">LinkedIn (URL)</label><input class="input" id="p-in" name="linkedin" type="url" value="' + esc(d.linkedin) + '"></div>' +
      '<label class="checkbox span-2"><input type="checkbox" name="curriculoPendente"' + (d.curriculoPendente ? " checked" : "") + '><span>Marcar currículo como “a confirmar” no site</span></label>' +
      "</div></div>" +
      '<div class="modal__foot" style="padding:1.5rem 0 0"><button type="button" class="btn btn--outline" data-close>Cancelar</button><button type="submit" class="btn">' + (isNew ? "Adicionar" : "Salvar") + "</button></div>" +
      "</form>";

    I.modal.open({
      title: isNew ? "Novo docente" : "Editar docente",
      subtitle: isNew ? "" : d.nome,
      html: html,
      onOpen: function (el) {
        const form = el.querySelector("#prof-form");
        const box = el.querySelector("#prof-photo");
        F.liveValidation(form);
        el.querySelector("#prof-file").addEventListener("change", function (e) {
          readImage(e.target.files[0], { max: 700, png: true }).then(function (data) {
            foto = data;
            box.innerHTML = '<img src="' + data + '" alt="">';
          }).catch(function (err) { I.toast(err.message, "alert-circle"); });
        });
        el.querySelector("#prof-nofoto").addEventListener("click", function () {
          foto = "";
          box.innerHTML = '<span class="adm-prof__initials">?</span>';
        });
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (!F.validate(form)) return;
          const v = form.elements;
          d.nome = v.nome.value.trim();
          d.titulo = v.titulo.value.trim();
          d.formacao = v.formacao.value.trim() || "A confirmar com a unidade";
          d.experiencia = v.experiencia.value.trim() || "A confirmar com a unidade";
          d.especializacoes = lines(v.especializacoes.value);
          d.bio = v.bio.value.trim();
          d.linkedin = v.linkedin.value.trim();
          d.curriculoPendente = v.curriculoPendente.checked;
          d.foto = foto;
          const parts = d.nome.replace(/^(Profa?\.|Dra?\.|\s)+/g, "").split(/\s+/).filter(Boolean);
          d.iniciais = ((parts[0] || "?")[0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
          if (isNew) {
            d.id = uniqueId(slugify(parts.join(" ")), D.professores);
            D.professores.push(d);
          } else {
            const i = D.professores.findIndex(function (x) { return x.id === d.id; });
            D.professores[i] = d;
          }
          if (persist(isNew ? "Docente adicionado." : "Docente atualizado.")) {
            I.modal.close(true);
            viewDocentes();
          }
        });
      }
    });
  }

  /* ---------------------------------------------------------------
     Página inicial (conteúdo)
     --------------------------------------------------------------- */
  const PAGE_GROUPS = [
    { title: "Topo (hero)", fields: [
      { k: "hero.titulo", l: "Título", hint: "Use *asteriscos* para o trecho em destaque" },
      { k: "hero.texto", l: "Texto de apoio", area: true },
      { k: "hero.imagem", l: "Foto de fundo", img: true }
    ] },
    { title: "Ensino odontológico", fields: [
      { k: "ensino.titulo", l: "Título", hint: "Use *asteriscos* para o trecho em destaque" },
      { k: "ensino.texto", l: "Texto", area: true },
      { k: "ensino.imagem", l: "Foto", img: true }
    ] },
    { title: "Espaço premium", fields: [
      { k: "espaco.titulo", l: "Título" },
      { k: "espaco.texto", l: "Texto", area: true },
      { k: "galeria.1.imagem", l: "Galeria — foto 1 (destaque)", img: true },
      { k: "galeria.1.legenda", l: "Legenda da foto 1" },
      { k: "galeria.2.imagem", l: "Galeria — foto 2", img: true },
      { k: "galeria.2.legenda", l: "Legenda da foto 2" },
      { k: "galeria.3.imagem", l: "Galeria — foto 3", img: true },
      { k: "galeria.3.legenda", l: "Legenda da foto 3" }
    ] },
    { title: "Networking", fields: [
      { k: "networking.titulo", l: "Título" },
      { k: "networking.texto", l: "Texto", area: true }
    ] },
    { title: "Cursos em destaque e chamada final", fields: [
      { k: "cursos.titulo", l: "Título da seção de cursos" },
      { k: "cursos.texto", l: "Texto da seção de cursos", area: true },
      { k: "cta.titulo", l: "Título da chamada final", hint: "Use *asteriscos* para o trecho em destaque" }
    ] }
  ];

  function imgField(f, val) {
    return '<div class="field adm-imgfield" data-imgfield="' + f.k + '"><span class="label">' + esc(f.l) + "</span>" +
      '<div class="adm-imgfield__row"><img src="' + I.img(val) + '" alt="">' +
      '<div class="adm-imgfield__btns">' +
      '<label class="btn btn--outline btn--sm">' + ic("upload") + 'Enviar foto<input type="file" accept="image/*" class="sr-only" data-file="' + f.k + '"></label>' +
      '<select class="select select--sm" data-preset="' + f.k + '" aria-label="Escolher foto da unidade"><option value="">Fotos da unidade…</option>' +
      PHOTO_OPTS().map(function (p) { return '<option value="' + esc(p.src) + '">' + esc(p.alt.split(" com ")[0]) + "</option>"; }).join("") +
      "</select></div></div>" +
      '<input type="hidden" name="' + f.k + '" value="' + esc(val) + '"></div>';
  }

  function viewPagina() {
    const C = D.conteudo;
    const content =
      '<form id="page-form" class="adm-page" novalidate>' +
      PAGE_GROUPS.map(function (g) {
        return '<section class="adm-card"><h2 class="adm-card__title">' + esc(g.title) + '</h2><div class="form-grid">' +
          g.fields.map(function (f) {
            const val = C[f.k] != null ? C[f.k] : "";
            if (f.img) return '<div class="span-2">' + imgField(f, val) + "</div>";
            const id = "pg-" + f.k.replace(/\./g, "-");
            return '<div class="field span-2"><label for="' + id + '">' + esc(f.l) + (f.hint ? ' <span class="field__hint">(' + esc(f.hint) + ")</span>" : "") + "</label>" +
              (f.area ? '<textarea class="textarea textarea--sm" id="' + id + '" name="' + f.k + '">' + esc(val) + "</textarea>" : '<input class="input" id="' + id + '" name="' + f.k + '" value="' + esc(val) + '">') +
              "</div>";
          }).join("") +
          "</div></section>";
      }).join("") +
      '<div class="adm-sticky-bar"><span class="small muted adm-dirty" hidden>' + ic("alert-circle") + " Alterações não salvas</span>" +
      '<button type="button" class="btn btn--outline" data-restore>' + ic("rotate-ccw") + "Textos originais</button>" +
      '<button type="submit" class="btn">' + ic("check") + "Salvar página</button></div>" +
      "</form>";
    mount(shell("pagina", "Página inicial", '<a class="btn btn--outline btn--sm" href="' + I.routes.home + '" target="_blank" rel="noopener">' + ic("external-link") + "Ver página</a>", content));

    const form = document.getElementById("page-form");
    let dirty = false;
    const mark = function () { dirty = true; form.querySelector(".adm-dirty").hidden = false; };
    form.addEventListener("input", mark);

    function setImg(k, src) {
      const box = form.querySelector('[data-imgfield="' + k + '"]');
      box.querySelector("img").src = I.img(src);
      form.elements[k].value = src;
      mark();
    }
    form.addEventListener("change", function (e) {
      const t = e.target;
      if (t.dataset.preset && t.value) { setImg(t.dataset.preset, t.value); t.value = ""; }
      if (t.dataset.file) {
        readImage(t.files[0], { max: 1800 }).then(function (data) { setImg(t.dataset.file, data); })
          .catch(function (err) { I.toast(err.message, "alert-circle"); });
        t.value = "";
      }
    });
    form.querySelector("[data-restore]").addEventListener("click", function () {
      confirmDialog({ title: "Restaurar textos originais", text: "Voltar todos os textos e fotos da página inicial para a versão original?", ok: "Restaurar" })
        .then(function (ok) {
          if (!ok) return;
          D.conteudo = copy(D.padrao.conteudo);
          if (persist("Página inicial restaurada.")) { guard = null; viewPagina(); }
        });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const next = Object.assign({}, D.conteudo);
      PAGE_GROUPS.forEach(function (g) { g.fields.forEach(function (f) { next[f.k] = form.elements[f.k].value.trim(); }); });
      const prev = D.conteudo;
      D.conteudo = next;
      if (persist("Página inicial salva. Recarregue o site para ver.")) {
        dirty = false;
        form.querySelector(".adm-dirty").hidden = true;
      } else {
        D.conteudo = prev;
      }
    });
    guard = function () { return dirty; };
  }

  /* ---------------------------------------------------------------
     Inscrições
     --------------------------------------------------------------- */
  function viewInscricoes() {
    const list = S.inscricoes();
    const content = list.length
      ? '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th scope="col">Protocolo</th><th scope="col">Data</th><th scope="col">Participante</th><th scope="col">Contato</th><th scope="col">Curso</th><th scope="col">Pagamento</th></tr></thead><tbody>' +
        list.map(function (r) {
          return "<tr><td class='nowrap'><code>" + esc(r.protocolo) + "</code></td><td class='nowrap'>" + fmtDateTime(r.criadoEm) + "</td>" +
            "<td><strong>" + esc(r.nome) + '</strong><span class="small muted d-block">' + esc(r.formacao) + (r.cidade ? " · " + esc(r.cidade) : "") + "</span></td>" +
            "<td>" + esc(r.email) + '<span class="small muted d-block">' + esc(r.telefone) + "</span></td>" +
            "<td>" + esc(r.cursoTitulo) + "</td>" +
            "<td class='nowrap'>" + (r.pagamento === "parcelado" ? "Parcelado" : "À vista") + '<span class="small muted d-block">' + I.money(r.valor) + "</span></td></tr>";
        }).join("") + "</tbody></table></div>"
      : '<div class="adm-card adm-empty">' + ic("inbox") + '<h2 class="h4">Nenhuma inscrição registrada</h2><p>Faça uma pré-inscrição em qualquer curso do site e ela aparecerá aqui.</p><a class="btn" href="' + I.routes.cursos + '" target="_blank" rel="noopener">Abrir catálogo</a></div>';
    const actions = list.length
      ? '<button type="button" class="btn btn--outline btn--sm" data-csv>' + ic("download") + "Exportar CSV</button>" +
        '<button type="button" class="btn btn--outline btn--sm" data-clear>' + ic("trash") + "Limpar</button>"
      : "";
    mount(shell("inscricoes", "Inscrições", actions, content));

    const csv = app.querySelector("[data-csv]");
    if (csv) csv.addEventListener("click", function () {
      const cols = ["protocolo", "criadoEm", "nome", "email", "telefone", "formacao", "cidade", "cursoTitulo", "pagamento", "valor"];
      const rows = [cols.join(";")].concat(list.map(function (r) {
        return cols.map(function (k) { return '"' + String(r[k] == null ? "" : r[k]).replace(/"/g, '""') + '"'; }).join(";");
      }));
      download("inscricoes-ioa-itc.csv", "﻿" + rows.join("\n"), "text/csv");
    });
    const clr = app.querySelector("[data-clear]");
    if (clr) clr.addEventListener("click", function () {
      confirmDialog({ title: "Limpar inscrições", text: "Apagar todas as " + list.length + " inscrições registradas neste navegador? A lotação dos cursos não é alterada.", ok: "Apagar", danger: true })
        .then(function (ok) {
          if (!ok) return;
          S.setInscricoes([]);
          I.toast("Inscrições apagadas.");
          viewInscricoes();
        });
    });
  }

  /* ---------------------------------------------------------------
     Backup e dados
     --------------------------------------------------------------- */
  function download(name, text, type) {
    const blob = new Blob([text], { type: type || "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function viewDados() {
    let size = 0;
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("ioa-admin:") === 0) size += (localStorage.getItem(k) || "").length; }); } catch (e) { /* ok */ }
    const content =
      '<div class="adm-grid-3">' +
      '<section class="adm-card"><span class="adm-card__icon">' + ic("download") + '</span><h2 class="h4">Exportar backup</h2><p class="muted">Baixe um arquivo JSON com cursos, docentes, textos da página e inscrições. Útil para levar as alterações para outro computador.</p><button type="button" class="btn btn--outline" data-export>Baixar backup</button></section>' +
      '<section class="adm-card"><span class="adm-card__icon">' + ic("upload") + '</span><h2 class="h4">Importar backup</h2><p class="muted">Carregue um arquivo exportado por este painel. Os dados atuais serão substituídos.</p><label class="btn btn--outline">Escolher arquivo<input type="file" accept="application/json,.json" class="sr-only" data-import></label></section>' +
      '<section class="adm-card"><span class="adm-card__icon adm-card__icon--danger">' + ic("rotate-ccw") + '</span><h2 class="h4">Restaurar dados padrão</h2><p class="muted">Descarta todas as edições feitas no painel e volta ao conteúdo original do protótipo.</p><button type="button" class="btn btn--danger" data-reset>Restaurar padrão</button></section>' +
      "</div>" +
      '<div class="notice" style="margin-top:1.5rem">' + ic("info") + "<span>Espaço usado neste navegador: <strong>" + (size / 1024).toFixed(0) + " KB</strong> (limite aproximado de 5 MB). Fotos enviadas são comprimidas automaticamente.</span></div>";
    mount(shell("dados", "Backup e dados", "", content));

    app.querySelector("[data-export]").addEventListener("click", function () {
      download("backup-ioa-itc-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(S.exportar(), null, 2));
    });
    app.querySelector("[data-import]").addEventListener("change", function (e) {
      const file = e.target.files[0];
      if (!file) return;
      file.text().then(function (txt) {
        S.importar(JSON.parse(txt));
        I.toast("Backup importado.");
        viewDados();
      }).catch(function (err) { I.toast(err.message || "Arquivo inválido.", "alert-circle"); });
      e.target.value = "";
    });
    app.querySelector("[data-reset]").addEventListener("click", function () {
      confirmDialog({ title: "Restaurar dados padrão", text: "Todas as edições de cursos, docentes, página e inscrições deste navegador serão descartadas. Deseja continuar?", ok: "Restaurar", danger: true })
        .then(function (ok) {
          if (!ok) return;
          S.reset();
          D.cursos = copy(D.padrao.cursos);
          D.professores = copy(D.padrao.professores);
          D.conteudo = copy(D.padrao.conteudo);
          I.toast("Dados padrão restaurados.");
          viewDados();
        });
    });
  }

  /* ---------------------------------------------------------------
     Roteamento por hash (#/cursos, #/cursos/<id>, …)
     --------------------------------------------------------------- */
  let guard = null;
  let current = location.hash;

  function route() {
    if (!isLogged()) { renderLogin(); return; }
    guard = null;
    current = location.hash;
    I.modal.close(true);
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const sec = parts[0] || "painel";
    const sub = parts[1] ? decodeURIComponent(parts[1]) : "";
    const label = (SECTIONS.find(function (s) { return s.key === sec; }) || {}).label || "Painel";
    document.title = label + " — Painel IOA | ITC São Luís";
    if (sec === "cursos" && sub) viewCurso(sub);
    else if (sec === "cursos") viewCursos();
    else if (sec === "docentes") viewDocentes();
    else if (sec === "pagina") viewPagina();
    else if (sec === "inscricoes") viewInscricoes();
    else if (sec === "dados") viewDados();
    else viewPainel();
  }

  window.addEventListener("hashchange", function () {
    if (guard && guard()) {
      const target = location.hash;
      history.replaceState(null, "", current || "#/painel");
      confirmDialog({ title: "Sair sem salvar?", text: "Há alterações não salvas nesta tela. Se sair agora, elas serão perdidas.", ok: "Sair sem salvar", danger: true })
        .then(function (ok) {
          if (!ok) return;
          guard = null;
          location.hash = target;
        });
      return;
    }
    route();
  });
  window.addEventListener("beforeunload", function (e) {
    if (guard && guard()) { e.preventDefault(); e.returnValue = ""; }
  });

  route();
})();
