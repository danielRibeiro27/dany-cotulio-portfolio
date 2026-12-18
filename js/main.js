(function () {
  "use strict";
  var SITE = window.SITE, Store = window.Store;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.from((root || document).querySelectorAll(sel)); };
  var el = function (tag, props, kids) {
    var node = Object.assign(document.createElement(tag), props || {});
    (kids || []).forEach(function (k) { node.append(k); });
    return node;
  };

  /* ---------- Contact details from js/config.js ---------- */
  var isPlaceholder = {
    email: /@example\./.test(SITE.email),
    phone: /^0+$/.test(SITE.phone.replace(/\D/g, "")),
    area: /^\[/.test(SITE.area)
  };
  $$("[data-site]").forEach(function (node) {
    var key = node.dataset.site;
    node.textContent = SITE[key];
    if (isPlaceholder[key]) node.classList.add("fill");
  });
  $$("[data-href]").forEach(function (node) {
    if (node.dataset.href === "tel") node.href = "tel:" + SITE.phone.replace(/[^\d+]/g, "");
    if (node.dataset.href === "mailto") node.href = "mailto:" + SITE.email;
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Navigation ---------- */
  var nav = $(".nav"), toggle = $(".nav-toggle"), sub = $(".has-sub"), subButton = $(".has-sub > button");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  }
  function setSub(open) {
    sub.classList.toggle("open", open);
    subButton.setAttribute("aria-expanded", open);
  }
  toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  subButton.addEventListener("click", function () { setSub(!sub.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) { setMenu(false); setSub(false); } });
  document.addEventListener("click", function (e) { if (!sub.contains(e.target)) setSub(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (sub.classList.contains("open")) { setSub(false); subButton.focus(); }
    else if (nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });

  var navLinks = $$(".nav > ul > li > a");
  function onScroll() {
    var line = window.innerHeight * 0.4, current = navLinks[0];
    navLinks.slice(1).forEach(function (a) {
      if ($(a.hash).getBoundingClientRect().top < line) current = a;
    });
    navLinks.forEach(function (a) {
      if (a === current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    var formTop = $("#form").getBoundingClientRect().top;
    $(".mobilebar").classList.toggle("away", formTop < window.innerHeight * 0.8 || window.scrollY < 200);
    $(".side-tab").classList.toggle("away", formTop < window.innerHeight * 0.6);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Slides at the top ---------- */
  var slides = $$(".slides > div"), slide = 0, timer = null, pause = $(".pause");
  function setPlaying(play) {
    clearInterval(timer);
    timer = play ? setInterval(function () {
      slides[slide].classList.remove("on");
      slide = (slide + 1) % slides.length;
      slides[slide].classList.add("on");
    }, 5500) : null;
    pause.textContent = play ? "Pausar fotos" : "Passar fotos";
  }
  pause.addEventListener("click", function () { setPlaying(!timer); });
  setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- Gallery ---------- */
  var PAGE = 20;
  var all = [], shown = [], filter = "all", limit = PAGE;
  var FILTERS = Object.assign({ all: "Tudo" }, Store.PLACES, { video: "Vídeos" });

  function matches(item, f) {
    return f === "all" || (f === "video" ? item.type === "video" : item.place === f);
  }
  function labelOf(item) { return item.caption || Store.PLACES[item.place] || "Foto"; }

  function tile(item, index) {
    var media;
    if (item.type === "video") {
      media = el("video", { src: Store.urlOf(item) + "#t=0.1", muted: true, loop: true, playsInline: true, preload: "metadata", tabIndex: -1 });
    } else {
      media = el("img", { loading: "lazy", alt: "", src: Store.urlOf(item) });
    }
    var button = el("button", { type: "button" }, [media]);
    button.setAttribute("aria-label", "Abrir " + (item.type === "video" ? "vídeo: " : "foto: ") + labelOf(item));
    if (item.type === "video") {
      button.append(el("span", { className: "play", textContent: "Vídeo" }));
      var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      button.addEventListener("pointerenter", function () { if (!still) media.play().catch(function () {}); });
      button.addEventListener("pointerleave", function () { media.pause(); });
    }
    if (item.caption) button.append(el("span", { className: "cap", textContent: item.caption }));
    button.addEventListener("click", function () { openAt(index); });
    return el("li", {}, [button]);
  }

  function renderGallery() {
    shown = all.filter(function (it) { return matches(it, filter); });
    var list = $(".photos");
    list.replaceChildren.apply(list, shown.slice(0, limit).map(tile));
    if (!shown.length) list.append(el("li", { className: "empty", textContent: "As primeiras fotos já estão a caminho." }));
    $("#more").hidden = shown.length <= limit;
    $$(".filters button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filter === filter); });
  }
  function setFilter(f) {
    filter = all.some(function (it) { return matches(it, f); }) ? f : "all";
    limit = PAGE;
    renderGallery();
    $("#gallery-status").textContent = FILTERS[filter] + ": " + shown.length + (shown.length === 1 ? " item" : " itens");
  }
  $("#more").addEventListener("click", function () {
    var first = limit;
    limit += PAGE;
    renderGallery();
    var next = $$(".photos button")[first];
    if (next) next.focus({ preventScroll: true });
  });
  Store.list().then(function (items) {
    /* Photos assigned to a fixed spot on the page */
    $$("[data-slot]").forEach(function (img) {
      var own = items.find(function (it) { return it.place === img.dataset.slot && it.type === "image"; });
      if (own) { img.src = Store.urlOf(own); img.alt = own.caption || Store.SLOTS[own.place]; }
      else img.closest(".slot").classList.add("is-sample");
    });

    var mine = items.filter(function (it) { return Store.PLACES[it.place]; });
    var samples = Store.hideSamples() ? [] : window.SAMPLES;
    all = mine.concat(samples);
    $("#sample-note").hidden = !samples.length;
    Object.keys(FILTERS).forEach(function (key) {
      if (key !== "all" && !all.some(function (it) { return matches(it, key); })) return;
      var b = el("button", { type: "button", textContent: FILTERS[key] });
      b.dataset.filter = key;
      b.addEventListener("click", function () { setFilter(key); });
      $(".filters").append(b);
    });
    renderGallery();
  });

  /* ---------- Photo viewer ---------- */
  var box = $("#lightbox"), at = 0;
  function show(i) {
    at = (i + shown.length) % shown.length;
    var item = shown[at];
    var media = item.type === "video"
      ? el("video", { src: Store.urlOf(item), controls: true, playsInline: true, autoplay: true })
      : el("img", { src: Store.urlOf(item), alt: labelOf(item) });
    $(".lb-stage").replaceChildren(media);
    $("#lb-caption").textContent = item.caption || "";
    $("#lb-count").textContent = (at + 1) + " de " + shown.length;
  }
  function openAt(i) { show(i); box.showModal(); }
  box.addEventListener("click", function (e) {
    var action = e.target.dataset.lb;
    if (action === "close") box.close();
    if (action === "prev") show(at - 1);
    if (action === "next") show(at + 1);
  });
  box.addEventListener("keydown", function (e) {
    if (e.target.tagName === "VIDEO") return;
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  box.addEventListener("close", function () { $(".lb-stage").replaceChildren(); });
  $("#lb-ask").addEventListener("click", function () {
    var notes = $("#f-notes");
    notes.value = (notes.value ? notes.value + "\n" : "") + "Quero algo assim: " + labelOf(shown[at]);
    box.close();
  });

  /* ---------- Booking form ---------- */
  var form = $("#form"), status = $("#form-status");
  var today = new Date();
  $("#f-date").min = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  $$("[data-need]").forEach(function (a) {
    a.addEventListener("click", function () {
      $$("[name=needs]", form).forEach(function (c) { if (c.value === a.dataset.need) c.checked = true; });
    });
  });

  function check(input) {
    var bad = !input.validity.valid || (input.required && !input.value.trim());
    var id = input.id + "-error", old = document.getElementById(id);
    if (old) old.remove();
    input.toggleAttribute("aria-invalid", bad);
    if (bad) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", id);
      var text = input.dataset.error || (input.type === "date" ? "Escolha uma data a partir de hoje." : "Confira esta resposta.");
      input.after(el("p", { className: "error", id: id, textContent: text }));
    } else input.removeAttribute("aria-describedby");
    return !bad;
  }
  var inputs = $$(".field input, .field textarea", form);
  inputs.forEach(function (input) {
    input.addEventListener("input", function () { if (input.hasAttribute("aria-invalid")) check(input); });
  });

  function message() {
    var d = new FormData(form);
    return {
      "Precisa de": d.getAll("needs").join(", ") || "Ainda não sabe",
      "Data": d.get("date").split("-").reverse().join("/") || "Ainda sem data",
      "Pessoas": d.get("guests"),
      "Cidade ou local": d.get("place").trim(),
      "Nome": d.get("name").trim(),
      "E-mail": d.get("email").trim(),
      "Telefone": d.get("phone").trim() || "Não informado",
      "Observações": d.get("notes").trim() || "Nenhuma"
    };
  }
  function draftLink(data) {
    var body = Object.keys(data).map(function (k) { return k + ": " + data[k]; }).join("\r\n");
    return "mailto:" + SITE.email + "?subject=" + encodeURIComponent(subject(data)) + "&body=" + encodeURIComponent(body);
  }
  function subject(data) { return "Pedido de orçamento: " + data.Nome + ", " + data.Pessoas + (data.Pessoas === "1" ? " pessoa" : " pessoas"); }

  function say(title, text, link) {
    status.replaceChildren(el("h3", { textContent: title }), el("p", { textContent: text }));
    if (link) status.append(el("a", { className: "btn", href: link, textContent: "Abrir no meu e-mail" }));
    status.focus();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.replaceChildren();
    var wrong = inputs.filter(function (i) { return !check(i); });
    if (wrong.length) { wrong[0].focus(); return; }
    if (form.elements._honey.value) return;

    var data = message(), link = draftLink(data);
    if (isPlaceholder.email) {
      say("Não enviado: o site ainda não tem e-mail", "Coloque o e-mail real da Dany em js/config.js e o formulário começa a funcionar. Até lá, dá para ver a mensagem como rascunho.", link);
      return;
    }
    if (SITE.sendWith === "mailto") {
      window.location.href = link;
      say("Sua mensagem está pronta", "Ela deve ter aberto no seu aplicativo de e-mail. É só enviar por lá que chega para a Dany.", link);
      return;
    }

    var button = $("button[type=submit]", form);
    button.disabled = true;
    button.textContent = "ENVIANDO";
    var abort = new AbortController();
    var timer = setTimeout(function () { abort.abort(); }, 20000);
    fetch("https://formsubmit.co/ajax/" + SITE.email, {
      method: "POST",
      signal: abort.signal,
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(Object.assign({ _subject: subject(data), _template: "table", _replyto: data["E-mail"] }, data))
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status); });
    }).then(function () {
      form.reset();
      say("Enviado. Obrigada, " + data.Nome + "!", "A Dany vai responder para " + data["E-mail"] + ".");
    }).catch(function (err) {
      console.error("Form not sent:", err);
      say("Não foi possível enviar", "Suas respostas continuam aqui. Você pode mandar a mesma mensagem pelo seu e-mail.", link);
    }).finally(function () {
      clearTimeout(timer);
      button.disabled = false;
      button.textContent = "ENVIAR PARA A DANY";
    });
  });
})();
