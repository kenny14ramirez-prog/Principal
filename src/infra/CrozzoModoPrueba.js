(function (global) {
  'use strict';

  var CLAVE_SESION = 'crozzo_modo_prueba';
  var MAX_LOG = 500;
  var log = [];

  var LECTURA_PERMITIDA = [/^http:\/\/127\.0\.0\.1:11434\//, /^http:\/\/localhost:11434\//];

  var CLAVES_BLOQUEADAS = [
    'crozzo_caja_sess_sales',
    'crozzo_fiscal_facturas_cache',
    'crozzo_int_pedidos_local',
    'crozzo_perfil_empresa',
    'pos_dian_config',
    'crozzo_int_config',
    'crozzo_supabase_config',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'supabase_key',
    'crozzo_db_direct_url',
    'crozzo_pg_pooler_url',
    'crozzo_reservorio_pg_url',
    'crozzo_secrets_vault_v2',
    'crozzo_cert_vault_cache',
    'crozzo_config_sealed_b64'
  ];
  var PREFIJOS_BLOQUEADOS = ['crozzo_secret_'];

  function activo() {
    try { return sessionStorage.getItem(CLAVE_SESION) === '1'; } catch (_) { return false; }
  }

  function registrar(tipo, detalle) {
    log.push({ t: new Date().toISOString(), tipo: tipo, detalle: String(detalle).slice(0, 200) });
    if (log.length > MAX_LOG) log.shift();
  }

  function claveBloqueada(clave) {
    if (CLAVES_BLOQUEADAS.indexOf(clave) >= 0) return true;
    for (var i = 0; i < PREFIJOS_BLOQUEADOS.length; i++) {
      if (String(clave).indexOf(PREFIJOS_BLOQUEADOS[i]) === 0) return true;
    }
    return false;
  }

  function urlDe(input) {
    if (typeof input === 'string') return input;
    if (input && typeof input.url === 'string') return input.url;
    return String(input);
  }

  function esLecturaPermitida(url) {
    for (var i = 0; i < LECTURA_PERMITIDA.length; i++) {
      if (LECTURA_PERMITIDA[i].test(url)) return true;
    }
    return false;
  }

  var fetchOriginal = global.fetch;
  if (typeof fetchOriginal === 'function') {
    global.fetch = function (input, init) {
      var metodo = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var url = urlDe(input);
      if (activo() && /^(POST|PUT|PATCH|DELETE)$/.test(metodo) && !esLecturaPermitida(url)) {
        registrar('red-bloqueada', metodo + ' ' + url);
        return Promise.resolve(new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return fetchOriginal.apply(this, arguments);
    };
  }

  if (global.Storage && global.Storage.prototype) {
    var setItemOriginal = global.Storage.prototype.setItem;
    global.Storage.prototype.setItem = function (clave, valor) {
      if (activo() && claveBloqueada(clave)) {
        registrar('storage-bloqueado', clave);
        return;
      }
      return setItemOriginal.apply(this, arguments);
    };
  }

  var contadorSim = 0;
  function envolverLocalDb(db) {
    if (!db || db.__pruebaEnvuelta) return db;
    var insertOriginal = db.insert && db.insert.bind(db);
    var updateOriginal = db.update && db.update.bind(db);
    var deleteOriginal = db.delete && db.delete.bind(db);
    if (insertOriginal) {
      db.insert = function (tabla, fila) {
        if (!activo()) return insertOriginal(tabla, fila);
        contadorSim += 1;
        registrar('local-insert-simulado', tabla);
        return Promise.resolve(Object.assign({ id: 'SIM-' + contadorSim }, fila));
      };
    }
    if (updateOriginal) {
      db.update = function (tabla, id, patch) {
        if (!activo()) return updateOriginal(tabla, id, patch);
        registrar('local-update-simulado', tabla + ' ' + id);
        return Promise.resolve(Object.assign({ id: id }, patch));
      };
    }
    if (deleteOriginal) {
      db.delete = function (tabla, id) {
        if (!activo()) return deleteOriginal(tabla, id);
        registrar('local-delete-simulado', tabla + ' ' + id);
        return Promise.resolve(true);
      };
    }
    db.__pruebaEnvuelta = true;
    return db;
  }

  function pintarBanner() {
    var el = document.getElementById('crozzoModoPruebaBanner');
    if (activo()) {
      if (!el) {
        el = document.createElement('div');
        el.id = 'crozzoModoPruebaBanner';
        el.textContent = 'MODO PRUEBA · nada real se guarda ni se envía';
        el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:100000;background:#f1c40f;color:#1a1a2e;font-weight:700;text-align:center;padding:4px;font-size:0.8rem;';
        document.body.appendChild(el);
      }
    } else if (el) {
      el.remove();
    }
  }

  function activar() {
    try { sessionStorage.setItem(CLAVE_SESION, '1'); } catch (_) {}
    registrar('modo-prueba', 'activado');
    pintarBanner();
  }

  function desactivar() {
    try { sessionStorage.removeItem(CLAVE_SESION); } catch (_) {}
    registrar('modo-prueba', 'desactivado');
    pintarBanner();
  }

  global.CrozzoModoPrueba = {
    activo: activo,
    activar: activar,
    desactivar: desactivar,
    envolverLocalDb: envolverLocalDb,
    registro: function () { return log.slice(); },
    pintarBanner: pintarBanner
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pintarBanner, { once: true });
  } else {
    pintarBanner();
  }
})(typeof window !== 'undefined' ? window : globalThis);
