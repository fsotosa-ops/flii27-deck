// Motor del deck v3 FLII 2027 (mismo patrón que el deck de Impulso U).
// - Escala el escenario de 1920×1080 a la pantalla.
// - Avanza por pasos: cada clic revela [data-paso=n] y ejecuta el paso n de la escena (escenas.js) en el laptop.
// - Sincroniza la vista del presentador (tecla P) por BroadcastChannel.
// Teclas: → espacio PageDown clic = adelante · ← PageUp = atrás · P = presentador · N = número · Inicio / Fin.
(() => {
  const laminas = [...document.querySelectorAll('section.lam')];
  const ids = laminas.map(l => l.id);
  const canal = new BroadcastChannel('flii-2027-deck');
  let i = 0, k = 0, S = 1;

  function ajustar() {
    S = Math.min(innerWidth / 1920, innerHeight / 1080);
    document.body.style.transform = `translate(${(innerWidth - 1920 * S) / 2}px, ${(innerHeight - 1080 * S) / 2}px) scale(${S})`;
  }

  // ---------- Pantallas de los dispositivos (laptop y celular)
  // Cada .vidrio tiene data-d (nombre) y data-ref (ancho natural de la captura). Las escenas dicen, por paso,
  // qué hace cada pantalla: cambiar de vista (img), desplazarse (baja, en px de la captura), marcar una zona (aro).
  const vidrios = lam => [...lam.querySelectorAll('.vidrio[data-d]')];
  const escala = v => v.clientWidth / +v.dataset.ref;
  const capaDe = v => v.querySelector('.capa') || v.appendChild(Object.assign(document.createElement('div'), { className: 'capa' }));
  let todosModo = false;
  function reiniciarPantallas(lam) {
    clearTimeout(lam._t);
    lam.querySelectorAll('.disp[data-desde]').forEach(d => d.classList.remove('ver'));
    vidrios(lam).forEach(v => {
      const img = v.querySelector('img.cap');
      if (img.dataset.orig) img.src = img.dataset.orig; else img.dataset.orig = img.getAttribute('src');
      const capa = capaDe(v);
      [img, capa].forEach(e => { e.style.transition = 'none'; e.style.transform = 'none'; void e.offsetWidth; e.style.transition = ''; });
      if (v.dataset.ref0) v.dataset.ref = v.dataset.ref0; else v.dataset.ref0 = v.dataset.ref;
      v.dataset.baja = 0; v._gen = (v._gen || 0) + 1;
      capa.innerHTML = '';
    });
  }
  function accion(lam, x, n) {
    if (x.mostrar) lam.querySelectorAll(`.disp[data-desde="${x.mostrar}"]`).forEach(d => d.classList.add('ver'));
    const v = lam.querySelector(`.vidrio[data-d="${x.d}"]`);
    if (!v) return;
    const img = v.querySelector('img.cap'), capa = capaDe(v);
    if ((x.limpiar !== false && !todosModo) || x.img) capa.innerHTML = '';
    if (x.img) { v._gen = (v._gen || 0) + 1; if (x.ref) v.dataset.ref = x.ref; }
    const gen = v._gen, s = escala(v);
    const marcar = () => {
      if (!x.aro || gen !== v._gen) return;
      const [ax, ay, w, h] = x.aro;
      const a = document.createElement('div');
      a.className = 'aro';
      const l = Math.max(ax * s - 6, x.dentro ? 3 : 26), r = Math.min((ax + w) * s + 6, v.clientWidth - (x.dentro ? 3 : 8));
      if (x.dentro) a.classList.add('dentro');
      Object.assign(a.style, { left: `${l}px`, top: `${ay * s - 6}px`, width: `${r - l}px`, height: `${h * s + 12}px` });
      a.innerHTML = `<span>${x.n ?? n}</span>`;
      capa.appendChild(a);
      requestAnimationFrame(() => requestAnimationFrame(() => a.classList.add('ver')));
    };
    if (x.baja !== undefined) { v.dataset.baja = x.baja; [img, capa].forEach(e => { e.style.transform = `translateY(${-x.baja * s}px)`; }); }
    if (x.img) {
      img.classList.add('cambia');
      setTimeout(() => { img.onload = () => { img.classList.remove('cambia'); }; img.src = x.img; if (img.complete) img.classList.remove('cambia'); }, 220);
      setTimeout(marcar, 520);
    } else setTimeout(marcar, x.baja !== undefined ? 700 : 0);
  }
  function aplicar(lam, paso, n) {
    if (!paso) return;
    (Array.isArray(paso) ? paso : [paso]).forEach(x => accion(lam, x, n));
  }
  // Al entrar a la lámina: las pantallas se mueven solas (desplazamiento inicial), como si alguien las usara.
  function arrancar(lam) {
    const ini = window.ESCENAS?.[lam.id]?.inicio;
    if (!ini) return;
    lam._t = setTimeout(() => aplicar(lam, ini.map(x => ({ ...x, limpiar: false })), 0), ini[0]?.ms ?? 900);
  }

  // ---------- Navegación
  const pasosDe = lam => {
    const v = [...lam.querySelectorAll('[data-paso]')].map(e => +e.dataset.paso);
    return Math.max(v.length ? Math.max(...v) : 0, (window.ESCENAS?.[lam.id]?.pasos || []).length);
  };

  function mostrar(n, todos = false) {
    const antes = laminas[i];
    i = Math.max(0, Math.min(ids.length - 1, n));
    const lam = laminas[i];
    k = 0;
    lam.querySelectorAll('[data-paso]').forEach(e => e.classList.remove('ver'));
    reiniciarPantallas(lam);
    lam.classList.remove('activa'); void lam.offsetWidth; lam.classList.add('activa');
    if (antes && antes !== lam) antes.classList.remove('activa');
    lam.querySelectorAll('.num-l').forEach(e => { e.textContent = `${i + 1} / ${ids.length}`; });
    history.replaceState(null, '', `#${i + 1}`);
    emitir();
    todosModo = todos; document.body.classList.toggle('captura', todos);
    if (todos) { const ini = window.ESCENAS?.[lam.id]?.inicio; if (ini) aplicar(lam, ini.map(x => ({ ...x, limpiar: false })), 0); const m = pasosDe(lam); for (let p = 0; p < m; p++) adelante(true); }
    else arrancar(lam);
  }

  function adelante(quedarse = false) {
    const lam = laminas[i];
    if (k < pasosDe(lam)) {
      k++;
      lam.querySelectorAll(`[data-paso="${k}"]`).forEach(e => e.classList.add('ver'));
      lam.querySelectorAll('.logro, .llamada').forEach(e => e.classList.toggle('actual', +e.dataset.paso === k));
      clearTimeout(lam._t);
      aplicar(lam, window.ESCENAS?.[lam.id]?.pasos?.[k - 1], k);
      emitir();
    } else if (!quedarse && i < ids.length - 1) mostrar(i + 1);
  }
  function atras() { if (i > 0) mostrar(i - 1); }

  function emitir() {
    const l = laminas[i], sig = laminas[i + 1];
    canal.postMessage({ i, total: ids.length, id: l.id, paso: k, pasos: pasosDe(l), quien: l.dataset.quien, tiempo: l.dataset.tiempo, notas: l.dataset.notas,
      siguiente: sig ? { id: sig.id } : null });
  }
  canal.onmessage = ({ data }) => {
    if (data.cmd === 'adelante') adelante();
    if (data.cmd === 'atras') atras();
    if (data.cmd === 'ir') mostrar(data.n);
    if (data.cmd === 'estado') emitir();
  };

  function teclas(key) {
    if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(key)) adelante();
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(key)) atras();
    else if (key === 'Home') mostrar(0);
    else if (key === 'End') mostrar(ids.length - 1);
    else if (key.toLowerCase() === 'p') open('presentador.html', 'presentador', 'width=1200,height=800');
    else if (key.toLowerCase() === 'n') document.body.classList.toggle('con-num');
  }
  addEventListener('keydown', e => {
    if ([' ', 'ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'Backspace', 'Enter'].includes(e.key)) e.preventDefault();
    teclas(e.key);
  });
  addEventListener('click', () => adelante());
  addEventListener('resize', ajustar);

  // Para capturar: ir(n, true) abre la lámina con todos sus pasos.
  window.__deck = { ids, total: ids.length, ir: (n, todos = true) => mostrar(n, todos) };
  ajustar();
  const ini = parseInt(location.hash.slice(1), 10);
  mostrar(Number.isFinite(ini) ? ini - 1 : 0);
})();
