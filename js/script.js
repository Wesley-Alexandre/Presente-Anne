/* ===== Presente para a Anne — script.js (JavaScript puro) ===== */
(() => {
  'use strict';

  /* Ajustes: os tempos da cena da rosa acompanham o CSS (.cena) */
  const CONFIG = {
    cenaRosaMs: 6800,
    envelopeMs: 2000,
    escritaMs: 5600,
    extensoes: ['jpg', 'jpeg', 'png', 'webp'] // tentadas automaticamente nas fotos
  };

  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const reduzir = () => mq.matches;
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const leve = () => innerWidth < 600;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const el = {
    corpo: document.body, intro: $('#intro'), btnInicio: $('#btn-inicio'), cena: $('#cena'),
    principal: $('#principal'), palco: $('#palco'), area: $('#envelope-area'), envelope: $('#envelope'),
    papel: $('#carta-papel'), btnMemorias: $('#btn-memorias'), galeria: $('#galeria'),
    fechamento: $('#fechamento'), btnReviver: $('#btn-reviver')
  };
  const estado = { iniciada: false, aberto: false };

  /* ---------- Pétalas e brilhos ---------- */
  function criarPetalas(box, { n = 12, dur = [14, 24], tam = [11, 22], op = [.6, .95], solta = false } = {}) {
    const f = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span'), d = rnd(...dur), s = p.style;
      p.className = 'petala' + (solta ? ' petala--solta' : '');
      s.setProperty('--x', (solta ? rnd(46, 54) : rnd(2, 98)).toFixed(1) + '%');
      s.setProperty('--ox', rnd(-30, 30).toFixed(0) + 'px');
      s.setProperty('--t', rnd(...tam).toFixed(1) + 'px');
      s.setProperty('--dur', d.toFixed(2) + 's');
      s.setProperty('--dx', rnd(14, 46).toFixed(0) + 'px');
      s.setProperty('--dxf', rnd(-45, 45).toFixed(0) + 'vw');
      s.setProperty('--giro', rnd(30, 110).toFixed(0) + 'deg');
      s.setProperty('--o', rnd(...op).toFixed(2));
      s.setProperty('--atraso', (solta ? rnd(3, 5.6) : -rnd(0, d)).toFixed(2) + 's');
      f.appendChild(p);
    }
    box.appendChild(f);
  }

  function criarBrilhos(box, n) {
    const cores = ['#fff', '#fff', '#8DBCE8'];
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span'), d = rnd(3, 6);
      b.className = 'brilho';
      b.style.cssText = `--x:${rnd(4, 94).toFixed(1)}%;--y:${rnd(4, 94).toFixed(1)}%;--s:${rnd(8, 18).toFixed(0)}px;` +
        `--dur:${d.toFixed(1)}s;--atraso:${(-rnd(0, d)).toFixed(1)}s;--cor:${cores[i % 3]}`;
      box.appendChild(b);
    }
  }

  function criarBokeh(box, n) {
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span'), s = b.style;
      b.className = 'bokeh';
      s.setProperty('--x', rnd(0, 95).toFixed(0) + '%'); s.setProperty('--y', rnd(0, 90).toFixed(0) + '%');
      s.setProperty('--s', rnd(70, 220).toFixed(0) + 'px'); s.setProperty('--dur', rnd(14, 26).toFixed(1) + 's');
      s.setProperty('--atraso', (-rnd(0, 14)).toFixed(1) + 's');
      s.setProperty('--dx', rnd(-60, 60).toFixed(0) + 'px'); s.setProperty('--dy', rnd(-50, 50).toFixed(0) + 'px');
      box.appendChild(b);
    }
  }

  /* ---------- Rosa: monta as camadas de pétalas ---------- */
  function montarRosa() {
    const NS = 'http://www.w3.org/2000/svg';
    $$('.camada[data-n]').forEach(g => {
      const n = +g.dataset.n, o = +g.dataset.o;
      for (let i = 0; i < n; i++) {
        const u = document.createElementNS(NS, 'use');
        u.setAttribute('href', '#petala');
        u.setAttribute('transform', `rotate(${o + i * 360 / n}) scale(${g.dataset.s})`);
        u.setAttribute('fill', `url(#${g.dataset.f})`);
        g.appendChild(u);
      }
    });
  }

  /* ---------- Chuva de confetes (canvas) ---------- */
  const Confete = (() => {
    const cv = $('#confete'), ctx = cv.getContext('2d');
    const CORES = ['#FFFFFF', '#FFFFFF', '#DCEEFF', '#B9D9F5', '#8DBCE8', '#C9D4E0', '#E4EAF1'];
    let L = 0, A = 0, pecas = [], emissores = [], ativo = false, ant = 0;

    function ajustar() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      L = innerWidth; A = innerHeight;
      cv.width = L * dpr; cv.height = A * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    addEventListener('resize', ajustar); ajustar();

    function nova() {
      const t = Math.random(), forma = t < .5 ? 'ret' : t < .72 ? 'circ' : 'petala';
      return {
        forma, cor: forma === 'petala' ? '#FFFFFF' : CORES[(Math.random() * CORES.length) | 0],
        tam: forma === 'circ' ? rnd(3, 5.5) : rnd(6, 11), alfa: rnd(.75, .95),
        x: rnd(-20, L + 20), y: rnd(-40, -10), vx: rnd(-25, 25), vy: rnd(40, 120), vmax: rnd(90, 170), g: rnd(60, 110),
        rot: rnd(0, 6.28), vr: rnd(-3, 3), flip: rnd(0, 6.28), vflip: rnd(3, 8), fase: rnd(0, 6.28), vfase: rnd(1.2, 2.6), amp: rnd(14, 38)
      };
    }

    function desenhar(p) {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.scale(1, Math.max(.15, Math.abs(Math.cos(p.flip))));
      ctx.globalAlpha = p.alfa * (p.y > A * .8 ? Math.max(0, 1 - (p.y - A * .8) / (A * .2 + 30)) : 1);
      ctx.fillStyle = p.cor;
      ctx.beginPath();
      if (p.forma === 'ret') ctx.rect(-p.tam / 2, -p.tam / 3, p.tam, p.tam * .66);
      else if (p.forma === 'circ') ctx.arc(0, 0, p.tam / 2, 0, 6.283);
      else {
        const s = p.tam;
        ctx.moveTo(0, -s); ctx.bezierCurveTo(s * .9, -s * .5, s * .7, s * .7, 0, s);
        ctx.bezierCurveTo(-s * .7, s * .7, -s * .9, -s * .5, 0, -s);
      }
      ctx.fill();
      if (p.cor === '#FFFFFF') { ctx.strokeStyle = 'rgba(120,152,184,.45)'; ctx.lineWidth = .8; ctx.stroke(); }
      ctx.restore();
    }

    function quadro(agora) {
      const dt = Math.min((agora - ant) / 1000, .05); ant = agora;
      for (let i = emissores.length - 1; i >= 0; i--) {
        const e = emissores[i];
        e.acum += e.taxa * dt * 1000;
        while (e.acum >= 1 && e.resta > 0) { pecas.push(nova()); e.acum--; e.resta--; }
        if (e.resta <= 0) emissores.splice(i, 1);
      }
      ctx.clearRect(0, 0, L, A);
      pecas = pecas.filter(p => {
        p.vy = Math.min(p.vy + p.g * dt, p.vmax);
        p.fase += p.vfase * dt;
        p.x += (p.vx + Math.cos(p.fase) * p.amp) * dt;
        p.y += p.vy * dt; p.rot += p.vr * dt; p.flip += p.vflip * dt;
        if (p.y > A + 30) return false;
        desenhar(p); return true;
      });
      if (pecas.length || emissores.length) requestAnimationFrame(quadro); else ativo = false;
    }

    function chuva({ duracao = 4500, quantidade = 140 } = {}) {
      if (reduzir()) return;
      const q = Math.round(quantidade * (L < 600 ? .6 : 1));
      emissores.push({ resta: q, taxa: q / duracao, acum: 0 });
      if (!ativo) { ativo = true; ant = performance.now(); requestAnimationFrame(quadro); }
    }
    return { chuva };
  })();

  /* ---------- Fluxo: 1ª tela -> rosa -> 2ª tela ---------- */
  async function comecar() {
    if (estado.iniciada) return;
    estado.iniciada = true;
    el.btnInicio.setAttribute('aria-disabled', 'true');
    el.intro.classList.add('saindo');
    el.intro.setAttribute('inert', '');
    el.cena.classList.add('ativa');
    if (!reduzir()) criarPetalas($('#petalas-cena'), { n: leve() ? 10 : 16, dur: [5, 8], tam: [10, 20], solta: true });
    await esperar(reduzir() ? 2400 : CONFIG.cenaRosaMs);
    await revelarSegundaTela();
  }

  async function revelarSegundaTela() {
    el.principal.hidden = false;
    scrollTo(0, 0);
    void el.principal.offsetWidth;
    el.corpo.classList.remove('bloqueado');
    el.principal.classList.add('revelado');
    criarPetalas($('#petalas-fundo'), { n: leve() ? 6 : 9, dur: [22, 34], tam: [10, 18], op: [.35, .7] });
    criarBokeh($('#luz-fundo'), leve() ? 4 : 7);
    criarBrilhos($('#luz-fundo'), leve() ? 8 : 14);
    el.cena.classList.add('saindo');
    await esperar(reduzir() ? 100 : 450);
    Confete.chuva({ duracao: 4800, quantidade: 150 }); // primeira revelação: chuva completa
    await esperar(reduzir() ? 100 : 1000);
    el.intro.hidden = true;
    $('#petalas-cena').replaceChildren();
    el.envelope.focus({ preventScroll: true });
  }

  /* ---------- Envelope e carta ---------- */
  async function abrirEnvelope() {
    if (estado.aberto) return;
    estado.aberto = true;
    el.envelope.setAttribute('aria-expanded', 'true');
    el.envelope.classList.add('aberto');
    await esperar(reduzir() ? 250 : CONFIG.envelopeMs);
    await mostrarCarta();
  }

  function envolverPalavras(raiz) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), nos = [];
    while (w.nextNode()) nos.push(w.currentNode);
    nos.forEach(no => {
      const f = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).forEach(parte => {
        if (!parte) return;
        if (/^\s+$/.test(parte)) f.appendChild(document.createTextNode(parte));
        else { const s = document.createElement('span'); s.className = 'palavra'; s.textContent = parte; f.appendChild(s); }
      });
      no.replaceWith(f);
    });
  }

  async function mostrarCarta() {
    envolverPalavras($('.carta-texto'));
    el.papel.hidden = false;
    void el.papel.offsetWidth;
    el.palco.classList.add('carta-ativa');
    el.area.setAttribute('inert', '');
    const alto = el.papel.offsetHeight > innerHeight * .9;
    el.papel.scrollIntoView({ behavior: reduzir() ? 'auto' : 'smooth', block: alto ? 'start' : 'center' });
    await esperar(reduzir() ? 0 : 900);
    el.area.hidden = true;
    el.papel.focus({ preventScroll: true });
    await escreverCarta();
    liberarGaleria();
  }

  async function escreverCarta() {
    const ps = $$('.carta-texto p');
    if (reduzir()) { $$('.palavra').forEach(p => p.classList.add('on')); return; }
    const total = $$('.palavra').length || 1;
    const passo = Math.max(30, Math.min(70, CONFIG.escritaMs / total));
    for (const p of ps) {
      const r = p.getBoundingClientRect();
      if (r.bottom > innerHeight - 24) scrollBy({ top: r.bottom - innerHeight + 96, behavior: 'smooth' });
      const ws = $$('.palavra', p);
      ws.forEach((w, i) => { w.style.transitionDelay = (i * passo) + 'ms'; });
      requestAnimationFrame(() => ws.forEach(w => w.classList.add('on')));
      await esperar(ws.length * passo + 500);
    }
  }

  function liberarGaleria() {
    el.galeria.hidden = false;
    el.fechamento.hidden = false;
    el.btnMemorias.hidden = false;
  }

  /* ---------- Galeria: fotos, placeholders e revelação ao rolar ---------- */
  function prepararFoto(img) {
    const moldura = img.closest('.moldura');
    const src = img.getAttribute('src'), m = src.match(/^(.*)\.([a-z0-9]+)$/i);
    const base = m ? m[1] : src, atual = m ? m[2].toLowerCase() : '';
    const fila = CONFIG.extensoes.filter(e => e !== atual);
    const falhou = () => {
      const prox = fila.shift();
      if (prox) img.src = `${base}.${prox}`; else moldura.classList.add('sem-foto');
    };
    img.addEventListener('error', falhou);
    if (img.complete && !img.naturalWidth) falhou();
  }

  function prepararGaleria() {
    $$('.moldura img').forEach(prepararFoto);
    $$('.polaroid').forEach((p, i) => p.style.setProperty('--atraso', (i % 3) * .14 + 's'));
    const alvos = $$('[data-revelar]');
    if (!('IntersectionObserver' in window)) { alvos.forEach(a => a.classList.add('visivel')); return; }
    const obs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); }
    }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
    alvos.forEach(a => obs.observe(a));
    const og = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { Confete.chuva({ duracao: 2200, quantidade: 55 }); og.disconnect(); }
    }, { threshold: .15 });
    og.observe(el.galeria);
  }

  /* ---------- Início ---------- */
  montarRosa();
  criarPetalas($('#petalas-intro'), { n: leve() ? 10 : 16 });
  criarBrilhos($('#brilhos-intro'), leve() ? 8 : 14);
  requestAnimationFrame(() => requestAnimationFrame(() => el.intro.classList.add('pronto')));
  prepararGaleria();


  el.btnInicio.addEventListener('click', comecar);
  el.envelope.addEventListener('click', abrirEnvelope);
  el.btnMemorias.addEventListener('click', () =>
    el.galeria.scrollIntoView({ behavior: reduzir() ? 'auto' : 'smooth', block: 'start' }));
  el.btnReviver.addEventListener('click', () => { scrollTo(0, 0); location.reload(); });
})();
