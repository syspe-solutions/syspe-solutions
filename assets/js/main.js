(function () {
  "use strict";

  var CFG = window.SYSPE_CONFIG || {};
  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- Armazenamento seguro (pode falhar em modo privado) ---------- */
  var store = {
    get: function (k) {
      try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignora */ }
    }
  };

  /* ---------- Links de WhatsApp ----------
     Qualquer elemento com [data-whatsapp] vira link para o WhatsApp.
     O valor do atributo, se houver, substitui a mensagem padrão. */
  function linkWhatsApp(texto) {
    var msg = texto || CFG.whatsappMensagem || "";
    var numero = String(CFG.whatsappNumero || "").replace(/\D/g, "");
    if (numero) return "https://wa.me/" + numero + (msg ? "?text=" + encodeURIComponent(msg) : "");
    return "mailto:" + CFG.emailContato + "?subject=" + encodeURIComponent("Contato pelo site") +
      (msg ? "&body=" + encodeURIComponent(msg) : "");
  }
  document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
    a.href = linkWhatsApp(a.getAttribute("data-whatsapp"));
    if (CFG.whatsappNumero) { a.target = "_blank"; a.rel = "noopener"; }
  });

  document.querySelectorAll("[data-email]").forEach(function (a) {
    if (!CFG.emailContato) return;
    a.href = "mailto:" + CFG.emailContato;
    if (!a.hasAttribute("data-email-manter-texto")) a.textContent = CFG.emailContato;
  });

  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Rolagem suave (Lenis) ----------
     Mesma técnica usada em sites como o da Cheesecake Labs: a rolagem
     ganha inércia. Desligada para quem pede menos movimento. */
  var lenis = null;
  if (!reduzMovimento && typeof window.Lenis === "function") {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    var quadro = function (tempo) { lenis.raf(tempo); window.requestAnimationFrame(quadro); };
    window.requestAnimationFrame(quadro);
  }

  // Links de âncora (#secao) rolam suavemente, descontando o cabeçalho fixo
  function alturaHeader() {
    var h = document.querySelector(".site-header");
    return h ? h.offsetHeight : 0;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || a.hasAttribute("data-whatsapp") && CFG.whatsappNumero) return;
    var alvo = url.hash === "#conteudo" ? null : document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!alvo) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(alvo, { offset: -alturaHeader() });
    else window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - alturaHeader(), behavior: reduzMovimento ? "auto" : "smooth" });
    if (history.pushState) history.pushState(null, "", url.hash);
  });

  /* ---------- Animações ao rolar ----------
     Cada bloco entra subindo poucos pixels enquanto aparece. Itens de uma
     mesma lista entram em sequência (escalonados). */
  if (!reduzMovimento && "IntersectionObserver" in window) {
    var regras = [
      // [seletor, tipo, deslocamento em px, escalonar irmãos (ms)]
      [".hero h1", "sobe", 24, 0],
      [".hero-lead", "sobe", 16, 0],
      [".hero-acoes", "sobe", 16, 0],
      [".faixa", "fade", 0, 0],
      [".cabeca h2, .contato h2", "sobe", 24, 0],
      [".cabeca .lead, .cabeca .link-seta", "sobe", 16, 0],
      [".cartao", "sobe", 24, 90],
      [".infra-item", "sobe", 24, 100],
      [".passo", "sobe", 16, 110],
      [".faq-item", "sobe", 12, 60],
      [".contato-lado", "sobe", 16, 0],
      [".pagina-topo h1, .pagina-topo .legenda", "sobe", 24, 0],
      [".pagina-topo .apoio", "sobe", 16, 0],
      [".texto-legal > *", "fade", 0, 0],
      [".footer-coluna", "sobe", 12, 70],
      [".footer-marca", "fade", 0, 0]
    ];
    var alvos = [];
    regras.forEach(function (r) {
      var grupos = new Map();
      document.querySelectorAll(r[0]).forEach(function (el) {
        if (el.hasAttribute("data-anim")) return;
        el.setAttribute("data-anim", r[1]);
        if (r[2]) el.style.setProperty("--anim-y", r[2] + "px");
        if (r[3]) {
          var pai = el.parentElement;
          var i = grupos.get(pai) || 0;
          el.style.setProperty("--anim-atraso", (i * r[3]) + "ms");
          grupos.set(pai, i + 1);
        }
        alvos.push(el);
      });
    });
    // Abertura da página: título, texto e botão do topo em sequência
    [".hero h1", ".hero-lead", ".hero-acoes", ".faixa"].forEach(function (sel, i) {
      var el = document.querySelector(sel);
      if (el) el.style.setProperty("--anim-atraso", (60 + i * 110) + "ms");
    });
    [".pagina-topo .legenda", ".pagina-topo h1", ".pagina-topo .apoio"].forEach(function (sel, i) {
      var el = document.querySelector(sel);
      if (el) el.style.setProperty("--anim-atraso", (80 + i * 120) + "ms");
    });

    root.classList.add("anima");
    var obsAnim = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("em-cena"); obsAnim.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    alvos.forEach(function (el) { obsAnim.observe(el); });

    // Garantia: nada fica invisível se o observador não disparar (ex.: impressão, abas em segundo plano)
    window.addEventListener("beforeprint", function () { alvos.forEach(function (el) { el.classList.add("em-cena"); }); });
  }

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav-principal");
  if (toggle && nav) {
    var fechar = function () {
      nav.classList.remove("aberto");
      root.classList.remove("menu-aberto");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      if (lenis) lenis.start();
    };
    toggle.addEventListener("click", function () {
      var aberto = nav.classList.toggle("aberto");
      root.classList.toggle("menu-aberto", aberto);
      toggle.setAttribute("aria-expanded", String(aberto));
      toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
      if (lenis) { if (aberto) lenis.stop(); else lenis.start(); }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) fechar(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("aberto")) { fechar(); toggle.focus(); }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", function (m) { if (m.matches) fechar(); });
  }

  /* ---------- Link ativo no menu conforme a seção visível ---------- */
  var linksMenu = document.querySelectorAll('.nav-lista a[href^="#"]');
  if (linksMenu.length && "IntersectionObserver" in window) {
    var mapa = {};
    linksMenu.forEach(function (a) { mapa[a.getAttribute("href").slice(1)] = a; });
    var obsMenu = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        var a = mapa[en.target.id];
        if (!a) return;
        if (en.isIntersecting) {
          linksMenu.forEach(function (l) { l.removeAttribute("aria-current"); });
          a.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(mapa).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) obsMenu.observe(s);
    });
  }

  /* ---------- Repositórios do GitHub ---------- */
  var CORES = {
    Python: "#3572A5", JavaScript: "#f1e05a", TypeScript: "#3178c6", Go: "#00ADD8",
    Java: "#b07219", "C#": "#178600", PHP: "#4F5D95", Ruby: "#701516", Rust: "#dea584",
    Shell: "#89e051", HTML: "#e34c26", CSS: "#563d7c", Kotlin: "#A97BFF", Dart: "#00B4AB",
    Vue: "#41b883", Dockerfile: "#384d54", C: "#555555", "C++": "#f34b7d", Elixir: "#6e4a7e"
  };

  function el(tag, cls, texto) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (texto != null) n.textContent = texto;
    return n;
  }

  var ICONE_ESTRELA = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z"/></svg>';

  function cardRepo(r) {
    var li = el("li");
    var art = el("article", "repo");
    var a = el("a", "repo-nome");
    a.href = r.html_url;
    a.rel = "noopener";
    a.appendChild(el("span", "org", (CFG.githubOrg || "") + "/"));
    a.appendChild(document.createTextNode(r.name));
    art.appendChild(a);
    art.appendChild(el("p", "repo-desc", r.description || "Sem descrição."));

    var meta = el("div", "repo-meta");
    if (r.language) {
      var lang = el("span");
      var ponto = el("i", "ponto-linguagem");
      ponto.style.background = CORES[r.language] || "#8a94a6";
      lang.appendChild(ponto);
      lang.appendChild(document.createTextNode(r.language));
      meta.appendChild(lang);
    }
    if (r.stargazers_count > 0) {
      var est = el("span");
      est.innerHTML = ICONE_ESTRELA;
      est.appendChild(document.createTextNode(String(r.stargazers_count)));
      est.setAttribute("aria-label", r.stargazers_count + " estrelas");
      meta.appendChild(est);
    }
    if (meta.childNodes.length) art.appendChild(meta);
    li.appendChild(art);
    return li;
  }

  function esqueletos(lista, n) {
    lista.innerHTML = "";
    for (var i = 0; i < n; i++) {
      var li = el("li");
      var art = el("article", "repo carregando");
      art.setAttribute("aria-hidden", "true");
      [55, 90, 70].forEach(function (w) {
        var b = el("div", "barra");
        b.style.width = w + "%";
        art.appendChild(b);
      });
      li.appendChild(art);
      lista.appendChild(li);
    }
  }

  function renderizar(lista, repos) {
    var limite = parseInt(lista.getAttribute("data-repos"), 10) || repos.length;
    lista.innerHTML = "";
    lista.setAttribute("aria-busy", "false");
    repos.slice(0, limite).forEach(function (r) { lista.appendChild(cardRepo(r)); });
  }

  function carregarRepos() {
    var chave = "syspe-repos:" + CFG.githubOrg;
    var cache = store.get(chave);
    var validade = (CFG.cacheMinutos || 60) * 60 * 1000;
    if (cache && cache.t && Date.now() - cache.t < validade && Array.isArray(cache.repos)) {
      return Promise.resolve(cache.repos);
    }
    var url = "https://api.github.com/orgs/" + encodeURIComponent(CFG.githubOrg) +
      "/repos?type=public&sort=updated&direction=desc&per_page=100";
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("GitHub " + res.status);
        return res.json();
      })
      .then(function (dados) {
        var repos = dados
          .filter(function (r) { return !r.fork && !r.archived; })
          .sort(function (a, b) { return new Date(b.updated_at) - new Date(a.updated_at); })
          .slice(0, CFG.maxRepos || 30)
          .map(function (r) {
            return {
              name: r.name,
              html_url: r.html_url,
              description: r.description,
              language: r.language,
              stargazers_count: r.stargazers_count
            };
          });
        store.set(chave, { t: Date.now(), repos: repos });
        return repos;
      });
  }

  var listas = document.querySelectorAll("[data-repos]");
  if (listas.length) {
    listas.forEach(function (l) {
      l.setAttribute("aria-busy", "true");
      esqueletos(l, Math.min(parseInt(l.getAttribute("data-repos"), 10) || 6, 6));
    });
    carregarRepos()
      .then(function (repos) {
        if (!repos.length) throw new Error("vazio");
        listas.forEach(function (l) { renderizar(l, repos); });
      })
      .catch(function () {
        listas.forEach(function (l) { renderizar(l, [CFG.destaque]); });
      });
  }
})();
