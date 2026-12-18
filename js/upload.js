(function () {
  "use strict";
  var Store = window.Store;
  var $ = function (s) { return document.querySelector(s); };
  var MAX_SIDE = 1800;            // photos are shrunk to this, so the page stays quick
  var BIG_VIDEO = 40 * 1024 * 1024;

  function el(tag, props, kids) {
    var node = Object.assign(document.createElement(tag), props || {});
    (kids || []).forEach(function (k) { node.append(k); });
    return node;
  }
  function say(lines) {
    $("#status").replaceChildren.apply($("#status"), lines.map(function (l) {
      return el("p", { textContent: l.text || l, className: l.bad ? "bad" : "" });
    }));
  }

  /* ---------- Reading files ---------- */
  function readImage(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("este navegador não abre esse formato de foto. Salve em JPG e tente de novo."));
      };
      img.onload = function () {
        var k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        var c = el("canvas", { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#F5F1E8";  // transparent PNGs get the page colour, not black
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (blob) {
          if (blob) resolve({ blob: blob, type: "image", ext: "jpg", w: c.width, h: c.height });
          else reject(new Error("a foto é grande demais para este aparelho."));
        }, "image/jpeg", 0.84);
      };
      img.src = url;
    });
  }

  function readVideo(file) {
    return new Promise(function (resolve, reject) {
      var v = el("video", { muted: true, preload: "metadata" }), url = URL.createObjectURL(file);
      var timer = setTimeout(fail, 15000);
      function done() { clearTimeout(timer); v.removeAttribute("src"); URL.revokeObjectURL(url); }
      function fail() { done(); reject(new Error("este navegador não abre esse vídeo. Salve em MP4 e tente de novo.")); }
      v.onerror = fail;
      v.onloadedmetadata = function () {
        var w = v.videoWidth, h = v.videoHeight;
        if (!w) return fail();
        done();
        var ext = (file.name.match(/\.([a-z0-9]{2,4})$/i) || [0, "mp4"])[1].toLowerCase();
        resolve({ blob: file, type: "video", ext: ext, w: w, h: h });
      };
      v.src = url;
    });
  }

  function add(files) {
    files = Array.from(files);
    var notes = [], count = 0, stamp = Date.now();
    return files.reduce(function (chain, file, i) {
      return chain.then(function () {
        say(["Adicionando " + (i + 1) + " de " + files.length + "."]);
        var isVideo = file.type.indexOf("video/") === 0;
        if (!isVideo && file.type.indexOf("image/") !== 0 && !/\.(heic|heif)$/i.test(file.name)) {
          throw new Error("aqui só entram fotos e vídeos.");
        }
        return (isVideo ? readVideo(file) : readImage(file)).then(function (item) {
          item.id = stamp.toString(36) + "-" + i + Math.random().toString(36).slice(2, 6);
          item.added = stamp + files.length - i;   // keeps the order they were picked in
          item.place = "food";
          item.caption = "";
          return Store.save(item);
        }).then(function () {
          count++;
          if (isVideo && file.size > BIG_VIDEO) notes.push(file.name + " foi adicionado, mas tem " + Math.round(file.size / 1048576) + " MB e vai demorar para abrir. Um vídeo mais curto funciona melhor.");
        });
      }).catch(function (err) {
        var full = err && err.name === "QuotaExceededError";
        notes.push({ bad: true, text: file.name + " não foi adicionado: " + (full ? "este aparelho está sem espaço." : err.message) });
      });
    }, Promise.resolve()).then(render).then(function () {
      if (count) notes.unshift(count + (count === 1 ? " arquivo adicionado. Agora diga onde ele vai aparecer." : " arquivos adicionados. Agora diga onde cada um vai aparecer."));
      say(notes);
    });
  }

  /* ---------- The list ---------- */
  function placeSelect(item) {
    var select = el("select", { id: "place-" + item.id });
    var group = function (label, map) {
      var g = el("optgroup", { label: label });
      Object.keys(map).forEach(function (k) { g.append(el("option", { value: k, textContent: map[k] })); });
      select.append(g);
    };
    group("Galeria", Store.PLACES);
    if (item.type === "image") group("Lugar fixo na página", Store.SLOTS);
    select.value = item.place;
    return select;
  }

  function row(item) {
    var media = item.type === "video"
      ? el("video", { src: Store.urlOf(item) + "#t=0.1", muted: true, preload: "metadata", className: "thumb" })
      : el("img", { src: Store.urlOf(item), alt: item.caption || "", className: "thumb", loading: "lazy" });
    var caption = el("input", { id: "caption-" + item.id, type: "text", value: item.caption || "", maxLength: 90 });
    var select = placeSelect(item);
    var removeBtn = el("button", { type: "button", textContent: "Remover" });
    removeBtn.setAttribute("aria-label", "Remover " + (item.caption || (item.type === "video" ? "este vídeo" : "esta foto")));

    function save() {
      item.caption = caption.value.trim();
      item.place = select.value;
      Store.save(item).catch(function () { say([{ bad: true, text: "A mudança não foi salva. Tente de novo." }]); });
    }
    caption.addEventListener("change", save);
    select.addEventListener("change", save);
    removeBtn.addEventListener("click", function () {
      if (!confirm("Remover " + (item.caption ? "\"" + item.caption + "\"" : (item.type === "video" ? "este vídeo" : "esta foto")) + "?")) return;
      Store.remove(item).then(render).then(function () { say(["Removido."]); });
    });

    return el("li", {}, [
      media,
      el("p", { className: "state", textContent: item.src ? "No site" : "Só neste aparelho" }),
      el("div", { className: "field" }, [el("label", { htmlFor: caption.id, textContent: "O que é?" }), caption]),
      el("div", { className: "field" }, [el("label", { htmlFor: select.id, textContent: "Onde vai aparecer?" }), select]),
      removeBtn
    ]);
  }

  function render() {
    return Store.list().then(function (items) {
      $("#items").replaceChildren.apply($("#items"), items.map(row));
      $("#empty").hidden = items.length > 0;
    });
  }

  /* ---------- Download: a plain, uncompressed ZIP ---------- */
  var TABLE = Array.from({ length: 256 }, function (_, n) {
    for (var k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {
    var parts = [], central = [], offset = 0;
    var now = new Date();
    var time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1;
    var date = (now.getFullYear() - 1980) << 9 | (now.getMonth() + 1) << 5 | now.getDate();
    function header(sig, size, fields) {
      var v = new DataView(new ArrayBuffer(size)), p = 4;
      v.setUint32(0, sig, true);
      fields.forEach(function (f) { if (f[0] === 2) v.setUint16(p, f[1], true); else v.setUint32(p, f[1], true); p += f[0]; });
      return v.buffer;
    }
    return files.reduce(function (chain, f) {
      return chain.then(function () { return f.blob.arrayBuffer(); }).then(function (buf) {
        var name = new TextEncoder().encode(f.name), crc = crc32(new Uint8Array(buf)), len = buf.byteLength;
        var common = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, crc], [4, len], [4, len], [2, name.length], [2, 0]];
        parts.push(header(0x04034b50, 30, common), name, f.blob);
        central.push(header(0x02014b50, 46, [[2, 20]].concat(common, [[2, 0], [2, 0], [2, 0], [4, 0], [4, offset]])), name);
        offset += 30 + name.length + len;
      });
    }, Promise.resolve()).then(function () {
      var size = central.reduce(function (n, p) { return n + p.byteLength; }, 0);
      var end = header(0x06054b50, 22, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]]);
      return new Blob(parts.concat(central, [end]), { type: "application/zip" });
    });
  }

  function exportZip() {
    return Store.list().then(function (items) {
      var files = [];
      var published = items.map(function (it) {
        var src = it.src;
        if (!src) {
          src = "media/uploads/" + it.id + "." + it.ext;
          files.push({ name: src, blob: it.blob });
        }
        return { id: it.id, src: src, type: it.type, place: it.place, caption: it.caption, w: it.w, h: it.h, added: it.added };
      });
      var js = "/* Dany's published photos and videos. upload.html writes this file for you. */\n" +
        "window.GALLERY = " + JSON.stringify({ hideSamples: Store.hideSamples(), items: published }, null, 2) + ";\n";
      files.push({ name: "media/gallery.js", blob: new Blob([js], { type: "text/javascript" }) });
      return zip(files);
    });
  }
  window.exportZip = exportZip;

  /* ---------- Wiring ---------- */
  $("#files").addEventListener("change", function (e) {
    var files = Array.from(e.target.files);
    e.target.value = "";
    if (files.length) add(files);
  });
  var drop = $("#drop");
  ["dragenter", "dragover"].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (n) { drop.addEventListener(n, function () { drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (e) { e.preventDefault(); add(e.dataTransfer.files); });

  $("#hide-samples").checked = Store.hideSamples();
  $("#hide-samples").addEventListener("change", function (e) { Store.hideSamples(e.target.checked); });

  $("#export").addEventListener("click", function () {
    var button = this;
    button.disabled = true;
    exportZip().then(function (blob) {
      var a = el("a", { href: URL.createObjectURL(blob), download: "fotos-dany.zip" });
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      say(["Arquivo fotos-dany.zip baixado."]);
    }).catch(function () {
      say([{ bad: true, text: "Não foi possível baixar. Tente de novo com menos vídeos." }]);
    }).finally(function () { button.disabled = false; });
  });

  render();
})();
