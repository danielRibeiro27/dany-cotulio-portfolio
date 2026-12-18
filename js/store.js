/* Photos and videos.
   Published items live in media/gallery.js. Items Dany has just added live in this
   browser (IndexedDB) until she downloads them for the website. Both pages read the
   merged list from here. */
(function () {
  "use strict";

  var PLACES = {
    food: "Comida", drinks: "Bebidas", desserts: "Sobremesas", events: "Festas"
  };
  var SLOTS = {
    "hero-1": "Topo da página, foto 1",
    "hero-2": "Topo da página, foto 2",
    "hero-3": "Topo da página, foto 3",
    "portrait": "Foto da Dany",
    "story-1": "História 1",
    "story-2": "História 2",
    "story-3": "História 3",
    "banner": "Foto larga acima do formulário"
  };

  var opening;
  function open() {
    if (!opening) opening = new Promise(function (resolve, reject) {
      var req = indexedDB.open("dany-photos", 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("items", { keyPath: "id" }); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return opening;
  }

  function run(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("items", mode);
        var req = fn(tx.objectStore("items"));
        tx.oncomplete = function () { resolve(req && req.result); };
        tx.onerror = tx.onabort = function () { reject(tx.error); };
      });
    });
  }

  function published() { return (window.GALLERY && window.GALLERY.items) || []; }

  /* Local changes win over the published version of the same item. Newest first. */
  function list() {
    return run("readonly", function (s) { return s.getAll(); })
      .catch(function () { return []; })
      .then(function (local) {
        var byId = new Map();
        published().forEach(function (it) { byId.set(it.id, it); });
        local.forEach(function (it) { byId.set(it.id, Object.assign({}, byId.get(it.id), it)); });
        return Array.from(byId.values())
          .filter(function (it) { return !it.deleted && (it.blob || it.src); })
          .sort(function (a, b) { return (b.added || 0) - (a.added || 0); });
      });
  }

  function remove(item) {
    var isPublished = published().some(function (it) { return it.id === item.id; });
    return run("readwrite", function (s) {
      return isPublished ? s.put({ id: item.id, deleted: true }) : s.delete(item.id);
    });
  }

  function hideSamples(value) {
    try {
      if (value === undefined) {
        var saved = localStorage.getItem("dany-hide-samples");
        return saved === null ? !!(window.GALLERY && window.GALLERY.hideSamples) : saved === "1";
      }
      localStorage.setItem("dany-hide-samples", value ? "1" : "0");
    } catch (e) { return !!(window.GALLERY && window.GALLERY.hideSamples); }
  }

  var urls = new Map();
  function urlOf(item) {
    if (!item.blob) return item.src;
    if (!urls.has(item.id)) urls.set(item.id, URL.createObjectURL(item.blob));
    return urls.get(item.id);
  }

  window.Store = {
    PLACES: PLACES, SLOTS: SLOTS, list: list, remove: remove, urlOf: urlOf, hideSamples: hideSamples,
    save: function (item) { return run("readwrite", function (s) { return s.put(item); }); }
  };
})();
