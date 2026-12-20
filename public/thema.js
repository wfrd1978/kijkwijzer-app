// Licht of donker, al vóór de rest van de app laadt (zodat het scherm niet eerst wit oplicht).
// Keuzes: 'donker' (standaard), 'avond' (donker van 20:00 tot 7:00, en altijd als de iPhone donker staat),
// 'iphone' (precies zoals de iPhone), 'licht' en 'donker'.
(function () {
  var AVOND_VAN = 20;
  var OCHTEND_TOT = 7;
  // De gewone leesfunctie bewaren: src/opslag.js zet er later zelf 'app:' voor, en dan zou
  // hier 'app:app:weergave' gelezen worden.
  var lees = Storage.prototype.getItem;
  var schrijf = Storage.prototype.setItem;

  function keuze() {
    try {
      // Deze app bewaart zijn keuzes met het voorvoegsel 'app:' (zie src/opslag.js).
      return lees.call(localStorage, 'app:weergave') || 'donker';
    } catch (e) {
      return 'donker';
    }
  }

  function toepassen() {
    var k = keuze();
    var uur = new Date().getHours();
    var avond = uur >= AVOND_VAN || uur < OCHTEND_TOT;
    var thema = k === 'licht' ? 'licht' : k === 'donker' || (k === 'avond' && avond) ? 'donker' : '';
    var root = document.documentElement;
    if (thema) root.setAttribute('data-thema', thema);
    else root.removeAttribute('data-thema');
    // De balk van de iPhone bovenin in dezelfde kleur als de achtergrond.
    var donker = thema === 'donker' || (!thema && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', donker ? '#0f1013' : '#f4f3ef');
  }

  toepassen();
  // De openingsanimatie één keer per dag: heb je hem vandaag al gezien, dan opent de app meteen.
  try {
    var d = new Date();
    var dag = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (lees.call(localStorage, 'app:openingGezien') === dag) document.documentElement.classList.add('geen-opening');
    else schrijf.call(localStorage, 'app:openingGezien', dag);
  } catch (e) {}
  // Elke minuut even kijken, en als de app weer in beeld komt: zo wisselt hij vanzelf om 20:00 en 7:00.
  setInterval(toepassen, 60000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) toepassen();
  });
  window.kijkThema = { toepassen: toepassen };
})();
