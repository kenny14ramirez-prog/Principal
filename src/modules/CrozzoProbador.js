(function (global) {
  'use strict';

  var PRUEBAS = [
    { area: 'Ventas', pagina: 'cajero', nombre: 'Pantalla de venta' },
    { area: 'Mesas', pagina: 'config-salon', nombre: 'Mesas y llevar' },
    { area: 'Comandas', pagina: 'comandas', nombre: 'Pantalla de comandas' },
    { area: 'Configuración', pagina: 'config-empresa', nombre: 'Datos de la empresa' }
  ];

  var MODELO = 'nemotron-3.5-bolt:e4b';
  var URL_IA = 'http://127.0.0.1:11434/api/chat';

  function esperar(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function largoPantalla() {
    var m = document.getElementById('mainContent');
    return m ? (m.textContent || '').trim().length : 0;
  }

  async function ejecutar() {
    if (!global.CrozzoModoPrueba || !global.CrozzoModoPrueba.activo()) {
      return { ok: false, error: 'El modo prueba no está activo.' };
    }
    var errores = [];
    var onError = function (e) { errores.push('error: ' + ((e && (e.message || (e.error && e.error.message))) || 'desconocido')); };
    var onRechazo = function (e) { errores.push('promesa rechazada: ' + ((e && e.reason && e.reason.message) || (e && e.reason) || 'desconocido')); };
    var errorOriginal = console.error;
    console.error = function () {
      errores.push('consola: ' + Array.prototype.slice.call(arguments).map(String).join(' ').slice(0, 200));
      errorOriginal.apply(console, arguments);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRechazo);
    var resultados = [];
    var registroInicio = global.CrozzoModoPrueba.registro().length;
    try {
      for (var i = 0; i < PRUEBAS.length; i++) {
        var p = PRUEBAS[i];
        var antes = errores.length;
        var inicio = Date.now();
        var fallo = null;
        try {
          if (typeof global.navigateTo !== 'function') throw new Error('navegación no disponible');
          global.navigateTo(p.pagina);
          await esperar(1500);
          if (largoPantalla() < 20) fallo = 'la pantalla no cargó contenido';
        } catch (e) {
          fallo = (e && e.message) || String(e);
        }
        var nuevos = errores.slice(antes);
        var estado = (fallo || nuevos.length > 0) ? 'fallo' : 'ok';
        var detalle = fallo || (nuevos.length > 0 ? nuevos.join(' | ') : 'carga correcta');
        resultados.push({ area: p.area, pagina: p.pagina, nombre: p.nombre, estado: estado, detalle: detalle, ms: Date.now() - inicio });
      }
      try { global.navigateTo('cajero'); } catch (_) {}
    } finally {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRechazo);
      console.error = errorOriginal;
    }
    var bloqueos = global.CrozzoModoPrueba.registro().slice(registroInicio).filter(function (r) { return r.tipo !== 'modo-prueba'; });
    var porTipo = {};
    bloqueos.forEach(function (b) { porTipo[b.tipo] = (porTipo[b.tipo] || 0) + 1; });
    return { ok: true, fecha: new Date().toISOString(), resultados: resultados, escriturasBloqueadas: bloqueos.length, porTipo: porTipo };
  }

  function textoReporte(rep) {
    if (!rep || !rep.ok) return (rep && rep.error) || 'No se pudo ejecutar el probador.';
    var lineas = ['Resultado de las pruebas (modo prueba, nada real se guardó):'];
    rep.resultados.forEach(function (r) {
      lineas.push((r.estado === 'ok' ? '✔ ' : '✖ ') + r.area + ' · ' + r.nombre + ': ' + r.detalle);
    });
    var t = rep.porTipo || {};
    lineas.push('Escrituras bloqueadas (comportamiento esperado en modo prueba, no son fallos): ' + rep.escriturasBloqueadas +
      ' · red ' + (t['red-bloqueada'] || 0) + ', almacenamiento ' + (t['storage-bloqueado'] || 0) +
      ', base local ' + ((t['local-insert-simulado'] || 0) + (t['local-update-simulado'] || 0) + (t['local-delete-simulado'] || 0)) + '.');
    return lineas.join('\n');
  }

  async function resumirConIA(rep) {
    var resp = await fetch(URL_IA, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODELO,
        stream: false,
        messages: [
          { role: 'system', content: 'Eres el analista de pruebas del POS BONA. Resume en español, en pocas líneas: qué funciona, qué falla y qué debe revisar una persona. Las escrituras bloqueadas en modo prueba son esperadas: no las reportes como fallo. No inventes errores que no estén en el reporte.' },
          { role: 'user', content: textoReporte(rep) }
        ]
      })
    });
    if (!resp.ok) throw new Error('la IA respondió ' + resp.status);
    var j = await resp.json();
    return (j.message && j.message.content) ? j.message.content : 'Sin análisis.';
  }

  global.CrozzoProbador = {
    ejecutar: ejecutar,
    textoReporte: textoReporte,
    resumirConIA: resumirConIA,
    pruebas: PRUEBAS
  };
})(typeof window !== 'undefined' ? window : globalThis);
