/* Shared site header: language dropdown and side menu. */
(function () {
  var langBtn = document.getElementById('lang-btn');
  var langMenu = document.getElementById('lang-menu');
  var menu = document.getElementById('menu');
  var menuBtn = document.getElementById('menu-btn');
  var scrim = document.getElementById('menu-scrim');
  if (!langBtn || !langMenu || !menu || !menuBtn || !scrim) return;

  var langItems = [].slice.call(langMenu.querySelectorAll('a'));
  function setLang(open, focusFirst) {
    langBtn.setAttribute('aria-expanded', open);
    langMenu.classList.toggle('is-open', open);
    if (open && focusFirst) (langMenu.querySelector('[aria-current="true"]') || langItems[0]).focus();
  }
  langBtn.addEventListener('click', function () { setLang(langBtn.getAttribute('aria-expanded') !== 'true', false); });
  langBtn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLang(true, true); }
  });
  langMenu.addEventListener('keydown', function (e) {
    var i = langItems.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); langItems[(i + 1) % langItems.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); langItems[(i - 1 + langItems.length) % langItems.length].focus(); }
    if (e.key === 'Escape') { setLang(false); langBtn.focus(); }
    if (e.key === 'Tab') setLang(false);
  });
  langItems.forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); setLang(false); langBtn.focus(); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.lang')) setLang(false); });

  function setMenu(open) {
    menu.classList.toggle('is-open', open); scrim.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', !open); menuBtn.setAttribute('aria-expanded', open);
    document.body.classList.toggle('menu-open', open);
    if (open) setTimeout(function () { menu.querySelector('.menu__close').focus({ preventScroll: true }); }, 50);
    else menuBtn.focus({ preventScroll: true });
  }
  menuBtn.addEventListener('click', function () { setMenu(true); });
  document.getElementById('menu-close').addEventListener('click', function () { setMenu(false); });
  scrim.addEventListener('click', function () { setMenu(false); });
  menu.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
    if (e.key === 'Tab') {
      var f = [].slice.call(menu.querySelectorAll('button, a')); var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
