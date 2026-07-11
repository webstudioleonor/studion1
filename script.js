/* =========================================================
   Studio Nº1 HairStyle — Anna Dashchenko
   JavaScript (vanilla, sem bibliotecas)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Ano atual no rodapé ---------- */
  var ano = document.getElementById('ano');
  if (ano) { ano.textContent = new Date().getFullYear(); }

  /* ---------- Menu burger (mobile) ---------- */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navlinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var aberto = links.classList.toggle('open');
      burger.classList.toggle('open', aberto);
      burger.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
    // Fechar o menu ao clicar num link
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        links.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Animações de scroll (IntersectionObserver) ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Lightbox da galeria ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var galItems = Array.prototype.slice.call(document.querySelectorAll('.gal-item'));
  var lista = galItems.slice();  // itens atualmente navegáveis (respeita o filtro ativo)
  var indiceAtual = 0;
  var ultimoFoco = null;

  function mostrarImagem(i) {
    if (!lista.length) { return; }
    indiceAtual = (i + lista.length) % lista.length; // ciclo
    var link = lista[indiceAtual];
    var img = link.querySelector('img');
    lbImg.setAttribute('src', link.getAttribute('href'));
    lbImg.setAttribute('alt', img ? img.getAttribute('alt') : '');
  }

  function abrirLightbox(i) {
    ultimoFoco = document.activeElement;
    mostrarImagem(i);
    lightbox.hidden = false;
    // forçar reflow para a transição de opacidade
    requestAnimationFrame(function () { lightbox.classList.add('show'); });
    document.body.style.overflow = 'hidden';
    lbClose.focus();
    document.addEventListener('keydown', teclasLightbox);
  }

  function fecharLightbox() {
    lightbox.classList.remove('show');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', teclasLightbox);
    setTimeout(function () { lightbox.hidden = true; lbImg.setAttribute('src', ''); }, 300);
    if (ultimoFoco) { ultimoFoco.focus(); }
  }

  function teclasLightbox(e) {
    if (e.key === 'Escape') { fecharLightbox(); }
    else if (e.key === 'ArrowRight') { mostrarImagem(indiceAtual + 1); }
    else if (e.key === 'ArrowLeft') { mostrarImagem(indiceAtual - 1); }
    else if (e.key === 'Tab') {
      // manter o foco dentro do lightbox (focus trap simples)
      var focaveis = [lbPrev, lbImg, lbNext, lbClose].filter(function (el) { return el; });
      var primeiro = focaveis[0];
      var ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    }
  }

  if (lightbox && galItems.length) {
    galItems.forEach(function (link) {
      link.addEventListener('click', function (ev) {
        ev.preventDefault();
        // Navegar apenas dentro dos itens atualmente visíveis (filtro ativo)
        lista = galItems.filter(function (el) { return !el.classList.contains('is-hidden'); });
        abrirLightbox(lista.indexOf(link));
      });
    });
    lbClose.addEventListener('click', fecharLightbox);
    lbPrev.addEventListener('click', function () { mostrarImagem(indiceAtual - 1); });
    lbNext.addEventListener('click', function () { mostrarImagem(indiceAtual + 1); });
    // Fechar ao clicar no fundo (fora da imagem e dos botões)
    lightbox.addEventListener('click', function (ev) {
      if (ev.target === lightbox) { fecharLightbox(); }
    });
  }

  /* ---------- Setas do carrossel da galeria ---------- */
  var galGrid = document.getElementById('galGrid');
  var galPrev = document.getElementById('galPrev');
  var galNext = document.getElementById('galNext');
  if (galGrid && galPrev && galNext) {
    var passo = function () { return Math.max(240, Math.round(galGrid.clientWidth * 0.8)); };
    galPrev.addEventListener('click', function () { galGrid.scrollBy({ left: -passo(), behavior: 'smooth' }); });
    galNext.addEventListener('click', function () { galGrid.scrollBy({ left: passo(), behavior: 'smooth' }); });
  }

  /* ---------- Filtros da galeria ---------- */
  var filtros = Array.prototype.slice.call(document.querySelectorAll('.gal-filter'));
  var msgVazio = document.getElementById('galEmptyMsg');
  if (filtros.length && galItems.length) {
    filtros.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filter');
        filtros.forEach(function (b) {
          var ativo = (b === btn);
          b.classList.toggle('is-active', ativo);
          b.setAttribute('aria-selected', ativo ? 'true' : 'false');
        });
        var visiveis = 0;
        galItems.forEach(function (item) {
          var mostrar = (cat === 'all' || item.getAttribute('data-cat') === cat);
          item.classList.toggle('is-hidden', !mostrar);
          if (mostrar) { visiveis++; }
        });
        if (msgVazio) { msgVazio.hidden = visiveis > 0; }
        if (galGrid) { galGrid.scrollTo({ left: 0, behavior: 'smooth' }); }
      });
    });
  }

  /* ---------- Banner de cookies (RGPD) ---------- */
  var banner = document.getElementById('cookieBanner');
  var aceitar = document.getElementById('cookieAccept');
  var recusar = document.getElementById('cookieReject');
  var CHAVE = 'studio-n1-cookies';

  function guardarConsentimento(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch (e) { /* localStorage indisponível */ }
  }

  function esconderBanner() {
    if (banner) { banner.hidden = true; }
  }

  if (banner) {
    var consentimento = null;
    try { consentimento = localStorage.getItem(CHAVE); } catch (e) { /* ignora */ }

    if (!consentimento) {
      banner.hidden = false;
    } else if (consentimento === 'aceitou') {
      ativarAnalytics();
    }

    if (aceitar) {
      aceitar.addEventListener('click', function () {
        guardarConsentimento('aceitou');
        esconderBanner();
        ativarAnalytics();
      });
    }
    if (recusar) {
      recusar.addEventListener('click', function () {
        guardarConsentimento('recusou');
        esconderBanner();
      });
    }
  }

  /* ---------- Ativação do Google Analytics após consentimento ---------- */
  function ativarAnalytics() {
    // TODO CLIENTE: descomentar e inserir o ID de Medição GA4 (G-XXXXXXXXXX)
    // para carregar o Analytics apenas depois de o utilizador aceitar os cookies.
    //
    // if (window.gaCarregado) { return; }
    // window.gaCarregado = true;
    // var s = document.createElement('script');
    // s.async = true;
    // s.src = 'https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX';
    // document.head.appendChild(s);
    // window.dataLayer = window.dataLayer || [];
    // function gtag(){ dataLayer.push(arguments); }
    // gtag('js', new Date());
    // gtag('config', 'G-XXXXXXXXXX');
  }

})();
