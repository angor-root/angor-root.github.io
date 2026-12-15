// Escena: un cuadro por cada tramo de scroll. Se bajan al acercarse, primero salteados, y siempre se dibuja el más cercano que ya llegó.
const N = 64, escena = document.getElementById('escena'), plano = escena.querySelector('.plano'), lienzo = plano.querySelector('canvas'), g = lienzo.getContext('2d'), pies = [...escena.querySelectorAll('.pies p')];
const [lista, mandada] = plano.querySelectorAll('.pc'), pared = plano.querySelector('.pared'), fondo = plano.querySelector('.fondo');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, carpeta = innerWidth * devicePixelRatio <= 1300 ? 'escena-m/' : 'escena/', cuadros = Array(N);
const ruta = k => carpeta + String(k).padStart(3, '0') + '.webp'; let lugares = null;
// Las capturas van encima del cuadro, en el lugar exacto de cada pantalla: así el texto se lee nítido en cualquier tamaño.
const poner = (e, [x, y, w, h]) => Object.assign(e.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%', visibility: 'visible' });
const colocar = k => {
  const l = lugares[k], [, y, , h] = l.pared; poner(lista, l.pc); poner(mandada, l.pc); poner(pared, l.pared);
  mandada.style.visibility = k / (N - 1) > .13 ? 'visible' : 'hidden'; pared.style.filter = `brightness(${l.luz ** .45})`;
  pared.style.clipPath = `inset(0 0 ${Math.max(0, (y + h - l.pc[1] + .018) / h) * 100}% 0)`;   // lo que tapa el borde del monitor
};
fetch('escena/lugares.json').then(r => r.json()).then(l => {
  lugares = l; if (quieto) { fondo.src = ruta(N - 1); return colocar(N - 1); }
  let ultimo = -1, pedido = 0, va = -1; colocar(0);
  const dibujar = () => {
    pedido = 0; const r = escena.getBoundingClientRect(), t = Math.max(0, Math.min(1, -(r.top - 53) / (r.height - innerHeight + 53)));
    va = va < 0 || Math.abs(t - va) < .002 ? t : va + (t - va) * .22; if (va !== t) pedir();   // alcanza al scroll con suavidad
    pies.forEach((p, i) => p.classList.toggle('si', i === (va < .13 ? 0 : va < .5 ? 1 : 2)));
    const k = Math.round(Math.min(1, va * 1.08) * (N - 1)); let n = -1;
    for (let d = 0; d < N && n < 0; d++) n = cuadros[k - d] ? k - d : cuadros[k + d] ? k + d : -1;
    if (n < 0) return;
    const c = cuadros[n], w = Math.min(c.width, plano.clientWidth * devicePixelRatio) | 0;
    if (lienzo.width !== w) { lienzo.width = w; lienzo.height = w * 9 / 16; g.imageSmoothingQuality = 'high'; ultimo = -1; }
    if (n === ultimo) return; ultimo = n; g.drawImage(c, 0, 0, lienzo.width, lienzo.height); colocar(n);
  };
  const pedir = () => { pedido = pedido || requestAnimationFrame(dibujar); };
  const traer = async () => {
    const orden = [...new Set([0, N - 1, ...[8, 4, 2, 1].flatMap(p => Array.from({ length: Math.ceil(N / p) }, (_, i) => i * p))])];
    const uno = async () => { while (orden.length) { const k = orden.shift(), i = new Image(); i.src = ruta(k); try { await i.decode(); cuadros[k] = i; pedir(); } catch { /* ese cuadro se salta */ } } };
    await Promise.all(Array.from({ length: 6 }, uno));
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); traer(); } }, { rootMargin: '100%' }).observe(escena);
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); dibujar();
}).catch(() => { /* queda la foto fija */ });

// Muestra del buscador, con unos pocos himnos
const H = [[193, 'Venid, fieles todos'], [228, 'Rey de mi vida'], [187, 'Al mundo paz'], [415, 'A solas con mi Dios'], [303, 'Nueva vida'], [147, 'Maravillosa gracia'], [148, 'Gracia admirable'], [10, 'Digno de honor'], [207, 'Tú dejaste tu trono'], [47, 'Adoremos a Dios'], [241, 'La cruz de Jesús'], [459, 'Prefiero a Cristo'], [56, 'Santo, santo, grande, eterno Dios'], [64, 'Santo, Santo, Santo']];
const q = document.getElementById('q'), sug = document.getElementById('sug'), orden = document.getElementById('orden'), vacio = document.getElementById('vacio');
const norma = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fila = ([n, t], clase = '') => { const l = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); b.textContent = n; s.textContent = t; l.className = clase; l.append(b, s); return l; };
const hallar = () => { const v = norma(q.value.trim()); return v ? H.filter(([n, t]) => /^\d+$/.test(v) ? String(n).startsWith(v) : norma(t).includes(v)).sort((a, b) => (b[0] == v) - (a[0] == v)).slice(0, 4) : []; };
const agregar = h => { orden.append(fila(h, 'nuevo')); while (orden.children.length > 6) orden.firstChild.remove(); q.value = ''; sug.hidden = vacio.hidden = true; q.setAttribute('aria-expanded', false); };
q.oninput = () => { const r = hallar(); vacio.hidden = true; sug.hidden = !r.length; q.setAttribute('aria-expanded', !!r.length); sug.replaceChildren(...r.map(h => { const l = fila(h); l.setAttribute('role', 'option'); l.onmousedown = e => { e.preventDefault(); agregar(h); }; return l; })); };
q.onblur = () => { sug.hidden = true; }; q.onfocus = () => q.oninput();
document.getElementById('demo').onsubmit = e => { e.preventDefault(); const r = hallar(); if (r.length) agregar(r[0]); else if (q.value.trim()) { vacio.hidden = false; q.select(); } };

// Prueba gratis: el formulario va a Supabase (nube/pruebas_web.sql), que solo deja crear, nunca leer. La clave es la publicable.
const KEY = 'sb_publishable_AguKdXeAnjw2v4qSYFjxBg_VXJftrBc', $ = s => document.querySelector(s), CORREO = 'calebchurata@gmail.com';
const rpc = async (f, datos) => {
  const r = await fetch('https://vxussjdcoxxyfwgokymx.supabase.co/rest/v1/rpc/' + f, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
  if (!r.ok) throw Object.assign(new Error(f), { status: r.status }); return r.json();
};
// Sistema de quien visita: primero va la descarga de su sistema; desde un teléfono o una Mac se ofrece mandarse el enlace.
const ua = navigator.userAgent, sistema = /Android/i.test(ua) ? 'teléfono' : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'teléfono' : /Windows/i.test(ua) ? 'Windows' : /Macintosh/.test(ua) ? 'Mac' : 'Linux';
document.documentElement.dataset.sistema = sistema;
const sirve = sistema === 'Windows' || sistema === 'Linux';
if (sistema === 'Linux') {
  $('.principal').textContent = 'Descargar para Linux'; $('.en-linux').hidden = false; $('.en-windows').hidden = true;
  document.querySelectorAll('.bajar').forEach(p => { const [w, l] = p.children; w.className = 'enlace'; l.className = 'boton'; p.prepend(l); });
  document.querySelectorAll('.donde').forEach(p => { p.textContent = 'Archivo .deb para Ubuntu 22.04, Linux Mint 21, Debian 12 o más nuevos.'; });
} else if (!sirve) {
  const aqui = sistema === 'teléfono' ? 'Estás en un teléfono' : 'Estás en una Mac'; $('.principal').textContent = 'Descargar';
  $('#sistema').textContent = `Dos meses gratis. ${aqui}: el programa se instala en una computadora con Windows o Linux que tenga Holyrics.`;
  document.querySelectorAll('.donde').forEach(p => { p.textContent = `${aqui}. Entra a esta página desde la computadora donde lo vas a instalar.`; });
}
const mostrar = async (codigo, iglesia, vence) => {
  const l = $('#lista-prueba'); l.querySelector('h2').textContent = 'Listo, ' + iglesia + '.'; l.querySelector('output').textContent = codigo;
  $('#hasta').textContent = vence ? 'Tu prueba dura hasta el ' + new Date(vence + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }) + '. Este es el código de tu iglesia:' : 'Este es el código de tu iglesia:';
  $('#pedir').hidden = true; l.hidden = false; l.focus({ preventScroll: true }); $('#prueba').scrollIntoView();
  const otro = $('.otro-equipo'); otro.hidden = sirve;
  otro.querySelector('button').onclick = () => {
    const texto = `Himnarios Pantalla para ${iglesia}. Código: ${codigo}. Se descarga en la computadora desde`, url = location.origin + location.pathname;
    if (navigator.share) navigator.share({ title: 'Himnarios Pantalla', text: texto, url }).catch(() => { /* lo canceló */ });
    else location.href = 'mailto:?subject=' + encodeURIComponent('Himnarios Pantalla') + '&body=' + encodeURIComponent(texto + ' ' + url);
  };
};
const enviar = (f, hacer) => { f.onsubmit = async e => {
  e.preventDefault(); const b = f.querySelector('button'), error = f.querySelector('.error'); b.disabled = true; error.textContent = '';
  try { error.textContent = await hacer(new FormData(f)) || ''; } catch (x) { error.textContent = x.status ? 'No se pudo completar ahora. Escríbenos a ' + CORREO + ' y te mandamos el código.' : 'No hay conexión. Vuelve a intentarlo.'; }
  b.disabled = false;
}; };
enviar($('#f-prueba'), async d => {
  const r = await rpc('pantalla_pedir_prueba', Object.fromEntries([...d].map(([k, v]) => ['p_' + k, v.trim()])));
  if (r.estado === 'lista') return mostrar(r.codigo, r.iglesia, r.vence);
  return { pendiente: 'Recibimos tu pedido. Te escribimos al correo con el código.', repetida: 'Ya hay una prueba con ese correo. Si perdiste el código, escríbenos a ' + CORREO + '.', datos: 'Revisa los datos: alguno no es válido.', tope: 'Hoy ya se entregaron muchas pruebas. Vuelve a intentarlo mañana.' }[r.estado];
});
enviar($('#f-codigo'), async () => {
  const c = $('#codigo').value.trim().toUpperCase(), r = (await rpc('pantalla_entrar', { p_codigo: c }))[0];
  return r ? mostrar(c, r.iglesia, r.vence) : 'Ese código no está activo. Si ya venció, escríbenos a ' + CORREO + ' y lo renovamos.';
});
$('.codigo button').onclick = async e => { try { await navigator.clipboard.writeText($('.codigo output').textContent); e.target.textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('.codigo output')); } };
$('#ir-codigo').onclick = e => { e.preventDefault(); $('#f-codigo').scrollIntoView({ block: 'center' }); $('#codigo').focus({ preventScroll: true }); };
