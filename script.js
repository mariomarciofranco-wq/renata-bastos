/* ==========================================================================
   Clínica Renata Bastos — Interações
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Utilidades ---------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Preloader ---------- */
  const preloader = $("#preloader");
  window.addEventListener("load", () => {
    if (preloader) setTimeout(() => preloader.classList.add("done"), 450);
  });
  // Segurança: remove após 3.5s mesmo se algo travar
  setTimeout(() => preloader && preloader.classList.add("done"), 3500);

  /* ---------- Tema claro/escuro ---------- */
  const themeToggle = $("#themeToggle");
  const saved = localStorage.getItem("rb-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  function applyTheme(theme) {
    if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
  }
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
      localStorage.setItem("rb-theme", isDark ? "light" : "dark");
    });
  }

  /* ---------- Header no scroll ---------- */
  const header = $("#header");
  const toTop = $("#toTop");

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 30);
    if (toTop) toTop.classList.toggle("visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Voltar ao topo ---------- */
  if (toTop) {
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------- Menu mobile ---------- */
  const navToggle = $("#navToggle");
  const nav = $("#nav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      navToggle.classList.toggle("active", open);
      navToggle.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$(".nav a", nav).forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        navToggle.classList.remove("active");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      })
    );
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );
  revealEls.forEach((el) => io.observe(el));

  /* ---------- Tabs de tratamentos ---------- */
  const tabBtns = $$(".tab-btn");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      $$(".tab-panel").forEach((p) => p.classList.remove("active"));
      const panel = $("#panel-" + btn.dataset.tab);
      if (panel) panel.classList.add("active");
    });
  });

  /* ---------- Slider Antes & Depois ---------- */
  const compare = $("#compare");
  if (compare) {
    const after = $(".compare-after", compare);
    const handle = $("#compareHandle");

    function setPos(x) {
      const rect = compare.getBoundingClientRect();
      let pct = ((x - rect.left) / rect.width) * 100;
      pct = Math.max(4, Math.min(96, pct));
      after.style.clipPath = `inset(0 0 0 ${pct}%)`;
      handle.style.left = pct + "%";
    }

    let dragging = false;
    const move = (e) => {
      if (!dragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      setPos(clientX);
    };

    handle.addEventListener("mousedown", (e) => {
      dragging = true;
      move(e);
      e.preventDefault();
    });
    handle.addEventListener("touchstart", (e) => {
      dragging = true;
      move(e);
      e.preventDefault();
    }, { passive: false });

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("touchmove", move, { passive: true });
    window.addEventListener("mouseup", () => (dragging = false));
    window.addEventListener("touchend", () => (dragging = false));

    // Suporte a clique em qualquer ponto
    compare.addEventListener("mousedown", (e) => {
      if (e.target === handle) return;
      setPos(e.clientX);
    });
  }

  /* ---------- Carrossel de depoimentos ---------- */
  const track = $("#carouselTrack");
  const dotsWrap = $("#carouselDots");
  const prevBtn = $("#prevBtn");
  const nextBtn = $("#nextBtn");

  if (track && dotsWrap) {
    const slides = $$(".depo-card", track);
    let index = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.className = "carousel-dot" + (i === 0 ? " active" : "");
      dot.setAttribute("aria-label", "Ir para depoimento " + (i + 1));
      dot.addEventListener("click", () => go(i));
      dotsWrap.appendChild(dot);
    });
    const dots = $$(".carousel-dot", dotsWrap);

    function go(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle("active", di === index));
    }
    function next() { go(index + 1); }
    function prev() { go(index - 1); }

    if (nextBtn) nextBtn.addEventListener("click", () => { next(); restart(); });
    if (prevBtn) prevBtn.addEventListener("click", () => { prev(); restart(); });

    function restart() {
      clearInterval(timer);
      timer = setInterval(next, 6000);
    }
    restart();

    // Pausa ao passar o mouse / tocar
    track.addEventListener("mouseenter", () => clearInterval(timer));
    track.addEventListener("mouseleave", restart);
  }

  /* ---------- FAQ ---------- */
  // Fecha os demais itens quando um abre (comportamento accordion)
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        faqItems.forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ---------- Formulário de contato (FormSubmit AJAX) ---------- */
  const form = $("#contactForm");
  const formMsg = $("#formMsg");

  if (form && formMsg) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("button[type='submit']", form);
      const original = btn.innerHTML;
      btn.innerHTML = "Enviando...";
      btn.disabled = true;
      formMsg.className = "form-msg";
      formMsg.textContent = "";

      const data = new FormData(form);
      // Ignora o campo honeypot para bloquear spam
      if (data.get("_honey")) return;

      try {
        const res = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(Object.fromEntries(data)),
        });
        if (res.ok) {
          formMsg.classList.add("ok");
          formMsg.textContent = "Mensagem enviada! Retorno em até 1 dia útil. ✦";
          form.reset();
        } else {
          throw new Error("erro");
        }
      } catch (err) {
        // Fallback: abre o WhatsApp com a mensagem preenchida
        const nome = data.get("nome") || "";
        const tel = data.get("telefone") || "";
        const interesse = data.get("interesse") || "";
        const msg = data.get("mensagem") || "";
        const texto = `Olá! Vim pelo site.%0A%0ANome: ${encodeURIComponent(nome)}%0AWhatsApp: ${encodeURIComponent(tel)}%0AInteresse: ${encodeURIComponent(interesse)}%0AMensagem: ${encodeURIComponent(msg)}`;
        window.open("https://wa.me/5521967273291?text=" + texto, "_blank");
        formMsg.classList.add("ok");
        formMsg.textContent = "Redirecionando para o WhatsApp para concluir seu contato...";
      } finally {
        btn.innerHTML = original;
        btn.disabled = false;
      }
    });
  }

  /* ---------- Ano dinâmico no rodapé ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
