/* Acabamento premium compartilhado pelos 4 sites de exemplo. */
(() => {
  const H = document.documentElement;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const anima = H.classList.contains('p-js');
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Rótulos numerados acima dos títulos */
  $$('h2[data-n]').forEach((h, i) => {
    const e = document.createElement('span');
    e.className = 'p-eyebrow';
    e.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i><span></span>`;
    e.lastChild.textContent = h.dataset.n;
    h.before(e);
  });

  /* Letreiros: repete o conteúdo até cobrir a tela, depois duplica para o loop */
  $$('.p-trilha').forEach(t => {
    const um = t.innerHTML;
    let meio = um, n = 0;
    while (t.scrollWidth < innerWidth * 1.2 && n++ < 10) { meio += um; t.innerHTML = meio; }
    t.innerHTML = meio + meio;
  });

  /* Barra de leitura, menu fixo e parallax */
  const barra = document.createElement('div');
  barra.className = 'p-barra';
  document.body.append(barra);
  const nav = document.querySelector('[data-fixo]');
  /* parallax só com mouse: no celular a rolagem por toque faz a foto tremer */
  const px = anima ? $$('[data-px]') : [];
  const comMouse = matchMedia('(hover: hover) and (pointer: fine)');
  let fixo = false;
  let pedido = false;
  const rolar = () => {
    pedido = false;
    const max = H.scrollHeight - innerHeight;
    barra.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    /* margem entre ligar e desligar, para o menu não ficar alternando perto do topo */
    if (nav && (fixo ? scrollY < 10 : scrollY > 60)) { fixo = !fixo; nav.classList.toggle('p-rolou', fixo); }
    px.forEach(el => {
      if (!comMouse.matches) { el.style.translate = ''; return; }
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -300 || r.top > innerHeight + 300) return;
      el.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * -el.dataset.px).toFixed(1)}px`;
    });
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(rolar); } }, { passive: true });
  addEventListener('resize', rolar);
  rolar();

  if (!anima) return;
  H.classList.add('p-ok');

  /* Títulos: cada palavra numa máscara */
  const dividir = el => {
    let i = 0;
    const andar = no => [...no.childNodes].forEach(n => {
      if (n.nodeType === 1) return andar(n);
      if (n.nodeType !== 3) return;
      let t = n.textContent;
      const pont = t.match(/^[.,!?;:…]+/), antes = n.previousSibling;
      if (pont && antes && antes.nodeType === 1) {
        const ult = [...antes.querySelectorAll('.p-w')].pop();
        if (ult) { ult.textContent += pont[0]; t = t.slice(pont[0].length); }
      }
      const frag = document.createDocumentFragment();
      t.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return frag.append(' ');
        const m = document.createElement('span'), w = document.createElement('span');
        m.className = 'p-m'; w.className = 'p-w'; w.style.setProperty('--i', i++); w.textContent = p;
        m.append(w); frag.append(m);
      });
      n.replaceWith(frag);
    });
    andar(el);
    el.classList.add('p-dividido');
  };
  const h1 = document.querySelector('h1');
  if (h1) dividir(h1);
  const h2s = $$('main h2');
  h2s.forEach(dividir);

  /* Entrada do topo em sequência */
  $$('[data-h]').forEach((el, i) => el.style.setProperty('--hd', `${i * 110 + 380}ms`));

  /* Revelar ao rolar */
  const TXT = 'main .lead, .p-eyebrow, .card, .plano, .lista li, .passo, .info>div, .duvidas details, .grupo, .resumo, .perg>div, .abas, .final p, .caixa .btn, .combo p, .combo b, .combo .btn, .quiz #enviar';
  const IMG = '.faixa>img, .fotos img, .quiz img, .combo>img';
  const alvos = [];
  const marcar = (sel, cls) => $$(sel).forEach(el => {
    if (el.closest('[data-heroi]') || el.classList.contains('p-r')) return;
    el.classList.add(cls); alvos.push(el);
  });
  marcar(TXT, 'p-r');
  marcar(IMG, 'p-ri');
  alvos.forEach(el => {
    const irmaos = [...el.parentElement.children].filter(x => alvos.includes(x));
    el.style.setProperty('--d', `${Math.min(irmaos.indexOf(el), 5) * 90}ms`);
    /* depois de aparecer, libera o elemento para os efeitos de hover */
    el.addEventListener('animationend', e => {
      if (e.target === el && /p-(sobe|abre)/.test(e.animationName)) el.classList.remove('p-r', 'p-ri', 'p-in');
    });
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('p-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  [...alvos, ...h2s].forEach(el => io.observe(el));

  /* Cortina com a marca */
  const cortina = document.createElement('div');
  cortina.className = 'p-intro';
  cortina.setAttribute('aria-hidden', 'true');
  cortina.innerHTML = '<div class="p-intro-m"><div class="logo"></div></div><i></i>';
  const logo = document.querySelector('.logo');
  if (logo) cortina.querySelector('.logo').innerHTML = logo.innerHTML;
  document.body.append(cortina);
  /* o nome cresce até o tamanho pedido, mas nunca passa de 80% da largura da tela */
  const caixa = cortina.querySelector('.p-intro-m');
  const alvo = parseFloat(getComputedStyle(H).getPropertyValue('--p-intro-escala')) || 1.8;
  const ajustar = () => {
    if (!caixa.isConnected || !caixa.offsetWidth) return;
    /* usa a menor largura informada: janela, página, área visível e tela do aparelho */
    const largura = Math.min(...[innerWidth, H.clientWidth, cortina.clientWidth, visualViewport && visualViewport.width, screen.width].filter(n => n > 0));
    const escala = Math.max(.5, Math.min(alvo, (largura * .78) / caixa.offsetWidth));
    caixa.style.scale = escala.toFixed(3);
    cortina.querySelector('i').style.top = `calc(50% + ${Math.round(caixa.offsetHeight * escala / 2 + 14)}px)`;
  };
  ajustar();
  /* mede de novo quando a fonte carrega ou a tela muda de tamanho */
  if (window.ResizeObserver) { const ro = new ResizeObserver(ajustar); ro.observe(caixa); ro.observe(cortina); }
  if (document.fonts) document.fonts.ready.then(ajustar);
  addEventListener('resize', ajustar);
  requestAnimationFrame(() => requestAnimationFrame(() => cortina.classList.add('p-a')));
  setTimeout(() => { H.classList.add('p-pronto'); cortina.classList.add('p-sai'); }, 1050);
  setTimeout(() => cortina.remove(), 2200);

  if (!fino) return;

  /* Cursor personalizado */
  const ponto = document.createElement('div'), anel = document.createElement('div');
  ponto.className = 'p-cursor'; anel.className = 'p-anel';
  document.body.append(anel, ponto);
  H.classList.add('p-cur', 'p-fora');
  let x = 0, y = 0, ax = 0, ay = 0, viu = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!viu) { ax = x; ay = y; viu = true; }
    H.classList.remove('p-fora');
    ponto.style.translate = `${x}px ${y}px`;
    H.classList.toggle('p-sobre', !!e.target.closest('a, button, summary'));
    const c = e.target.closest('.card, .plano, .item, .grupo');
    if (c) {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }
  }, { passive: true });
  H.addEventListener('mouseleave', () => H.classList.add('p-fora'));
  const seguir = () => {
    ax += (x - ax) * .18; ay += (y - ay) * .18;
    anel.style.translate = `${ax.toFixed(1)}px ${ay.toFixed(1)}px`;
    requestAnimationFrame(seguir);
  };
  seguir();

  /* Botões magnéticos */
  $$('.btn, .zap').forEach(b => {
    let r = null;
    b.addEventListener('pointerenter', () => { r = b.getBoundingClientRect(); });
    b.addEventListener('pointermove', e => {
      if (!r) return;
      b.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .32).toFixed(1)}px`;
    });
    b.addEventListener('pointerleave', () => { b.style.translate = ''; r = null; });
  });
})();
