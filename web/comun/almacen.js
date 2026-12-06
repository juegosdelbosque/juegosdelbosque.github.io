// Lo que el juego guarda en el navegador (perfiles, récords, ajustes) lleva el prefijo "bosque.".
// Las versiones anteriores usaban otro prefijo: la primera vez se pasa todo al nuevo, para no perder nada.
// Este módulo no exporta nada; lo importan los que leen el almacén nada más cargarse, y así se ejecuta antes.
for (const nombre of ['localStorage', 'sessionStorage']) {
  try {
    const a = window[nombre];
    if (a.getItem('bosque.migrado')) continue;
    const viejas = [];
    for (let i = 0; i < a.length; i++) { const k = a.key(i); if (/^juegos[a-z]+\./.test(k)) viejas.push(k); }
    for (const k of viejas) {
      const nueva = 'bosque.' + k.slice(k.indexOf('.') + 1);
      if (a.getItem(nueva) === null) a.setItem(nueva, a.getItem(k));
      a.removeItem(k);
    }
    a.setItem('bosque.migrado', '1');
  } catch (e) { /* sin almacén (modo privado, visor…): nada que migrar */ }
}

// Dentro de la app de la tele, la web publicada y la copia que va dentro de la APK son "sitios" distintos y no
// comparten lo guardado. La primera vez que la app abre la web publicada se trae lo de la copia de dentro (perfiles,
// récords, ajustes): pasa por appassets…/traer.html, que lo devuelve en la dirección (#traer=…), y aquí se guarda
// lo que falte. Solo una vez, salga bien o mal; las APK antiguas, sin traer.html, se saltan el viaje.
const COPIA = 'https://appassets.androidplatform.net';
try {
  const ls = localStorage;
  if (location.hash.startsWith('#traer=')) {
    const datos = JSON.parse(decodeURIComponent(location.hash.slice(7)));
    for (const [k, v] of Object.entries(datos)) if (/^bosque\./.test(k) && ls.getItem(k) === null) ls.setItem(k, String(v));
    ls.setItem('bosque.traido', '1');
    history.replaceState(null, '', location.pathname + location.search);
  } else if (window.NativePad && location.origin !== COPIA && location.protocol === 'https:' && !ls.getItem('bosque.traido')) {
    ls.setItem('bosque.traido', '1');
    fetch(COPIA + '/traer.html', { method: 'HEAD' })
      .then((r) => { if (r.ok) location.replace(COPIA + '/traer.html#' + encodeURIComponent(location.href)); })
      .catch(() => { /* APK antigua: nada que traer */ });
  }
} catch (e) { /* nada */ }
