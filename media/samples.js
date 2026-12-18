/* Stand-in pictures until Dany adds hers. Sources are listed in DEVELOPER-LOG.md. */
window.SAMPLES = [
  ["beef.jpg", "food", "Carne fatiada, alface e cebola roxa"],
  ["tarts.jpg", "desserts", "Tortinhas de frutas"],
  ["cocktails.jpg", "drinks", "Três drinques no balcão"],
  ["clip-mixing.mp4", "food", "Preparando molho de framboesa"],
  ["chocolate-cake.jpg", "desserts", "Bolo de chocolate com cobertura"],
  ["long-table.jpg", "events", "Mesa longa com flores"],
  ["salmon.jpg", "food", "Salmão com verduras"],
  ["cream-jars.jpg", "desserts", "Creme com morango no potinho"],
  ["service-drinks.jpg", "drinks", "Refresco de morango com limão"],
  ["ribs.jpg", "food", "Costela para dividir"],
  ["raspberry-slice.jpg", "desserts", "Bolo de framboesa em camadas"],
  ["buffet.jpg", "events", "Bufê quente"],
  ["mint-lime.jpg", "drinks", "Hortelã com limão"],
  ["service-food.jpg", "food", "Salada com salmão e milho"],
  ["clip-fruit.mp4", "drinks", "Frutas para o ponche"],
  ["birthday-cake.jpg", "desserts", "Bolo de aniversário colorido"],
  ["garden.jpg", "events", "Almoço ao ar livre"],
  ["salad.jpg", "food", "Salada com nozes e queijo feta"],
  ["blackberry.jpg", "drinks", "Amora com laranja seca"],
  ["berry-cake.jpg", "desserts", "Bolo de casamento com frutas vermelhas"]
].map(function (s) {
  return {
    id: "sample-" + s[0], src: "media/samples/" + s[0], sample: true,
    type: /\.mp4$/.test(s[0]) ? "video" : "image", place: s[1], caption: s[2]
  };
});
