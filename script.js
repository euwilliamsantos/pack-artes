/* Interações da página Dripay — versão em JavaScript puro (sem React).
   Edite à vontade: menu flutuante, CTA fixo, carrosséis e timer. */
(function () {
  "use strict";

  var root = document.querySelector(".va2");
  if (!root) return;

  /* Links marcados com data-unavailable não iniciam compra alguma. */
  root.querySelectorAll("[data-unavailable]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      window.alert(
        "Compras e acesso aos materiais estão temporariamente indisponíveis. Nenhum pagamento foi iniciado."
      );
    });
  });

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Menu flutuante */
  var menu = root.querySelector("#floatMenu");
  var toggle = root.querySelector("#floatToggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = menu ? menu.classList.toggle("open") : false;
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* CTA fixo: aparece depois de rolar, some quando a oferta está na tela */
  var sticky = root.querySelector("#stickyCta");
  var offer = root.querySelector("#oferta");
  function updateSticky() {
    var bounds = offer ? offer.getBoundingClientRect() : null;
    var visible = bounds && bounds.top < window.innerHeight && bounds.bottom > 0;
    if (sticky) sticky.classList.toggle("show", window.scrollY > 600 && !visible);
  }
  window.addEventListener("scroll", updateSticky, { passive: true });
  updateSticky();

  /* Carrosséis: rolagem contínua, pausa e arrasto com o dedo/mouse */
  var carousels = Array.prototype.slice.call(root.querySelectorAll(".va-carousel"));
  var states = carousels.map(function (carousel) {
    var track = carousel.querySelector(".va-track");
    var position = 0;
    var dragging = false;
    var lastX = 0;
    var button = carousel.querySelector(".carousel-control");
    var paused = reducedMotion.matches;

    function label() {
      if (button) button.textContent = paused ? "Reproduzir temas" : "Pausar temas";
    }
    label();

    if (button) {
      button.addEventListener("click", function () {
        paused = !paused;
        label();
      });
    }

    carousel.addEventListener("pointerdown", function (event) {
      if (event.target.closest("button") || event.button !== 0) return;
      dragging = true;
      paused = true;
      label();
      lastX = event.clientX;
      carousel.setPointerCapture(event.pointerId);
    });
    carousel.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      position -= event.clientX - lastX;
      lastX = event.clientX;
    });
    carousel.addEventListener("pointerup", function () {
      dragging = false;
    });
    carousel.addEventListener("pointercancel", function () {
      dragging = false;
    });
    reducedMotion.addEventListener("change", function () {
      if (reducedMotion.matches) {
        paused = true;
        label();
      }
    });

    return function (delta) {
      if (!track) return;
      var bounds = carousel.getBoundingClientRect();
      if (bounds.bottom < -150 || bounds.top > window.innerHeight + 150) return;
      var gap = parseFloat(getComputedStyle(track).gap) || 14;
      var half = (track.scrollWidth + gap) / 2;
      if (!paused && !dragging) position += 70 * delta;
      position = ((position % half) + half) % half;
      track.style.transform = "translate3d(" + -position + "px,0,0)";
    };
  });

  var frameId = 0;
  var lastFrame = 0;
  function frame(time) {
    var delta = Math.min(lastFrame ? (time - lastFrame) / 1000 : 0, 0.1);
    lastFrame = time;
    states.forEach(function (advance) {
      advance(delta);
    });
    frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);

  /* Timer de 12 minutos e data de hoje */
  var seconds = 12 * 60;
  var timer = root.querySelector("#timer");
  window.setInterval(function () {
    seconds = Math.max(0, seconds - 1);
    if (timer) {
      timer.textContent =
        String(Math.floor(seconds / 60)).padStart(2, "0") +
        " : " +
        String(seconds % 60).padStart(2, "0");
    }
  }, 1000);

  root.querySelectorAll(".dataAtual").forEach(function (date) {
    date.textContent = new Date().toLocaleDateString("pt-BR");
  });

  root.dataset.ready = "true";
})();
