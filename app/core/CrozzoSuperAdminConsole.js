/**
 * Bona Origen — Consola unificada de Super Admin (KENNY).
 * Reemplaza el menú disperso por una consola con tabs: Negocios, Despliegue, Diagnóstico,
 * Honeypot, IA, Identidad, Auditoría, Actualizaciones.
 */
(function (global) {
  'use strict';

  var CONSOLE_ID = 'crozzoSuperAdminConsole';
  var _activeTab = 'negocios';

  function isSuperAdmin() {
    try { if (typeof global.isSuperAdminUser === 'function' && global.isSuperAdminUser()) return true; } catch (_) {}
    try { var sid = sessionStorage.getItem('crozzo_session_user'); if (sid && String(sid).toUpperCase() === 'KENNY') return true; } catch (_) {}
    return false;
  }

  function getKpiHtml() {
    var kpis = [];
    // Businesses
    try {
    } catch (_) {}
    // Errors
    try {
      var el = (typeof global.crozzoGetErrorLog === 'function') ? global.crozzoGetErrorLog() : null;
      var errCount = (el && Array.isArray(el)) ? el.length : 0;
      kpis.push({ label: 'Errores', value: errCount, icon: '⚠️' });
    } catch (_) {}
    // Honeypot
    try {
      if (global.CrozzoHoneypotJaula && typeof global.CrozzoHoneypotJaula.getStats === 'function') {
        var hs = global.CrozzoHoneypotJaula.getStats();
        kpis.push({ label: 'Trampas', value: (hs && hs.actionCount) || 0, icon: '🪤' });
      }
    } catch (_) {}
    // AI status
    try {
      var tier = (global.CrozzoAiDeviceProfile && typeof global.CrozzoAiDeviceProfile.getTier === 'function') ? global.CrozzoAiDeviceProfile.getTier() : '—';
      kpis.push({ label: 'IA Tier', value: tier, icon: '🤖' });
    } catch (_) {}
    // Token expiry
    try {
      var token = (global.CrozzoSuperAdminCentral && global.CrozzoSuperAdminCentral.getTokenExpiry) ? global.CrozzoSuperAdminCentral.getTokenExpiry() : null;
      if (token) kpis.push({ label: 'Token', value: token, icon: '🔑' });
    } catch (_) {}

    if (!kpis.length) return '';
    return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;position:relative;z-index:1;">' +
      kpis.map(function (k) {
        return '<div style="background:#f8f9fa;border:1px solid #ddd;border-radius:14px;padding:12px 16px;text-align:center;min-width:90px;transition:transform .18s ease,box-shadow .18s ease;" onmouseover="this.style.transform=\'translateY(-2px)\';this.style.boxShadow=\'0 6px 18px rgba(0,0,0,0.1)\'" onmouseout="this.style.transform=\'\';this.style.boxShadow=\'\'">' +
          '<div style="font-size:1.5rem;margin-bottom:2px;">' + k.icon + '</div>' +
          '<div style="font-size:1.25rem;font-weight:800;color:#1a1a2e;">' + k.value + '</div>' +
          '<div style="font-size:0.68rem;color:#888;text-transform:uppercase;letter-spacing:0.06em;margin-top:2px;">' + k.label + '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  function renderTabs() {
    var tabs = [
      { id: 'negocios', label: 'Negocios', icon: '🏢' },
      { id: 'despliegue', label: 'Despliegue', icon: '🚀' },
      { id: 'diagnostico', label: 'Diagnóstico', icon: '🔍' },
      { id: 'honeypot', label: 'Honeypot', icon: '🪤' },
      { id: 'ia', label: 'IA', icon: '🤖' },
      { id: 'identidad', label: 'Identidad', icon: '🎨' },
      { id: 'auditoria', label: 'Auditoría', icon: '📋' },
      { id: 'actualizaciones', label: 'Updates', icon: '🔄' },
    ];
    return '<div style="display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap;position:relative;z-index:1;padding:4px;background:#f1f3f5;border-radius:12px;border:1px solid #ddd;">' +
      tabs.map(function (t) {
        var active = t.id === _activeTab;
        var st = active
          ? 'background:#1a1a2e;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.15);border:1px solid #1a1a2e;'
          : 'background:transparent;color:#666;border:1px solid transparent;';
        return '<button type="button" data-sa-tab="' + t.id + '" style="padding:8px 14px;border-radius:9px;cursor:pointer;font-size:0.78rem;font-weight:600;letter-spacing:0.03em;transition:all .18s ease;' + st + '">' + t.icon + ' ' + t.label + '</button>';
      }).join('') +
    '</div>';
  }

  function renderTabContent() {
    switch (_activeTab) {
      case 'negocios': return renderNegocios();
      case 'despliegue': return renderDespliegue();
      case 'diagnostico': return renderDiagnostico();
      case 'honeypot': return renderHoneypot();
      case 'ia': return renderIA();
      case 'identidad': return renderIdentidad();
      case 'auditoria': return renderAuditoria();
      case 'actualizaciones': return renderActualizaciones();
      default: return '<p>Pestaña no encontrada.</p>';
    }
  }

  var _returnHook = null;
  global.crozzoSaReturn = function () {
    var h = _returnHook;
    _returnHook = null;
    if (h) h();
  };

  global._saAbrirForm = function (tipo) {
    var el = document.getElementById(CONSOLE_ID);
    if (el) el.remove();
    _returnHook = function () { abrir(); };
    if (tipo === 'registro' && typeof global.crozzoSamFormRegistro === 'function') { global.crozzoSamFormRegistro(); return; }
    if (tipo === 'acceso' && typeof global.crozzoSamFormAcceso === 'function') { global.crozzoSamFormAcceso(); return; }
    _returnHook = null;
    alert('Formulario no disponible en esta versión.');
    abrir();
  };

  function renderNegocios() {
    return '<h3 style="margin:0 0 12px;">Negocios registrados</h3>' +
      '<div id="sa-negocios-lista"><p style="color:#8a8a96;">Cargando negocios…</p></div>' +
      '<div style="margin-top:12px;display:flex;gap:8px;">' +
        '<button type="button" class="btn btn-primary" onclick="window._saAbrirForm(\'registro\')">+ Registrar negocio</button>' +
        '<button type="button" class="btn btn-outline" onclick="window._saAbrirForm(\'acceso\')">Acceder a existente</button>' +
      '</div>';
  }
  function saMensajeError(codigo) {
    var mapa = {
      no_token: 'Sesión de Super Admin expirada: vuelva a iniciar sesión.',
      network_error: 'Sin conexión con la nube.',
      list_failed: 'La nube rechazó la consulta. Revise las políticas de acceso.',
    };
    return mapa[codigo] || ('No se pudo cargar la lista (' + (codigo || 'desconocido') + ').');
  }
  function cargarNegocios() {
    var cont = document.getElementById('sa-negocios-lista');
    if (!cont) return;
    var pintar = function (html) { cont.innerHTML = CrozzoSanitize.sanitizeHtml(html); };
    if (typeof global.CrozzoSuperAdminCentral === 'undefined') {
      pintar('<p style="color:#e74c3c;">Módulo de negocios no cargado.</p>');
      return;
    }
    Promise.resolve(global.CrozzoSuperAdminCentral.listarNegocios()).then(function (res) {
      if (!res || res.ok === false) {
        pintar('<p style="color:#e74c3c;">' + CrozzoSanitize.escapeHtml(saMensajeError(res && res.error)) + '</p>');
        return;
      }
      var lista = res.negocios || [];
      if (!lista.length) {
        pintar('<p style="color:#8a8a96;">No hay negocios registrados.</p>');
        return;
      }
      var html = '';
      lista.forEach(function (n) {
        var id = JSON.stringify(String(n.id || '')).replace(/"/g, '&quot;');
        html += '<div style="border:1px solid #3a3a42;border-radius:8px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">' +
          '<div><strong>' + CrozzoSanitize.escapeHtml(n.nombre || n.id || '') + '</strong><br>' +
          '<span style="font-size:0.8rem;color:#8a8a96;">NIT: ' + CrozzoSanitize.escapeHtml(n.nit || '—') + ' · ' +
          CrozzoSanitize.escapeHtml(n.direccion || '') + '</span></div>' +
          '<div style="display:flex;gap:4px;"><button type="button" class="btn btn-sm btn-outline" onclick="window._saVerNegocio(' + id + ')">Ver (solo lectura)</button>' +
          '<button type="button" class="btn btn-sm btn-outline" onclick="window._samCrearSucursal && window._samCrearSucursal(' + id + ')">+ Sucursal</button></div>' +
          '</div>';
      });
      pintar(html);
    }).catch(function (e) {
      pintar('<p style="color:#e74c3c;">' + CrozzoSanitize.escapeHtml('Error al cargar: ' + ((e && e.message) || e)) + '</p>');
    });
  }
  global._saVerNegocio = function (id) {
    if (typeof global._samAccederNegocio === 'function') global._samAccederNegocio(id);
  };

  function renderDespliegue() {
    return '<p style="color:#b8b8c2;">Versiones, diagnóstico y despliegue de la plataforma.</p>' +
      '<button type="button" class="btn btn-primary" onclick="window._saCerrarYAbrirDeploy()">Abrir centro de despliegue</button>';
  }

  function renderDiagnostico() {
    return '<h3 style="margin:0 0 12px;">Diagnóstico del sistema</h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
        '<button type="button" class="btn btn-outline" onclick="window._saDiag()">Ejecutar diagnóstico</button>' +
        '<button type="button" class="btn btn-outline" onclick="window._saReadiness()">Readiness</button>' +
        '<button type="button" class="btn btn-outline" onclick="window._saCerrarYAbrirDeploy()">Centro de despliegue</button>' +
      '</div>' +
      '<div id="sa-diag-out" style="font-size:0.85rem;color:#b8b8c2;"></div>';
  }
  function saSalida(texto) {
    var el = document.getElementById('sa-diag-out');
    if (el) el.textContent = texto;
  }
  global._saDiag = function () {
    var f = global.crozzoDiagComunicacion;
    if (typeof f !== 'function') { saSalida('Diagnóstico no disponible en esta versión.'); return; }
    try {
      f();
      saSalida('Diagnóstico ejecutado. Si no ve resultados, avise al soporte con este mensaje.');
    } catch (e) {
      saSalida('Error al ejecutar el diagnóstico: ' + ((e && e.message) || e));
    }
  };
  global._saReadiness = function () {
    var f = global.crozzoRunProductionReadiness;
    if (typeof f !== 'function') { saSalida('Readiness no disponible en esta versión.'); return; }
    try {
      f();
      saSalida('Readiness ejecutado.');
    } catch (e) {
      saSalida('Error en readiness: ' + ((e && e.message) || e));
    }
  };

  function renderHoneypot() {
    var html = '<h3 style="margin:0 0 12px;">Honeypot (trampa de ratas)</h3>';
    try {
      if (global.CrozzoHoneypotJaula && typeof global.CrozzoHoneypotJaula.getStats === 'function') {
        var st = global.CrozzoHoneypotJaula.getStats();
        html += '<div style="background:#1f1f24;border-radius:8px;padding:12px;font-size:0.85rem;margin-bottom:12px;">' +
          'Activo: ' + (st.active ? 'Sí' : 'No') + ' · Bloqueado: ' + (st.blocked ? 'Sí' : 'No') + '<br>' +
          'Decoy: ' + (st.decoy || '—') + ' · Duración: ' + (st.duration || 0) + 's<br>' +
          'Pantallas visitadas: ' + (st.visitedScreens ? st.visitedScreens.join(', ') : '—') + '<br>' +
          'Acciones: ' + (st.actionCount || 0) + ' · Alertas: ' + (st.alertCount || 0) +
        '</div>';
        html += '<div id="sa-honeypot-out" style="font-size:0.85rem;color:#b8b8c2;margin-bottom:8px;"></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-outline" data-sa-act="honeypot-export">Exportar log</button>' +
          '<button type="button" class="btn btn-outline" data-sa-act="honeypot-clear">Limpiar logs</button>' +
          '<button type="button" class="btn btn-outline" data-sa-act="honeypot-disable">Desactivar jaula</button>' +
        '</div>';
      } else {
        html += '<p style="color:#6b6b78;">Módulo honeypot no disponible.</p>';
      }
    } catch (e) { html += '<p style="color:#6b6b78;">Error: ' + e.message + '</p>'; }
    return html;
  }

  function renderIA() {
    var html = '<h3 style="margin:0 0 12px;">Asistente IA</h3>';
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
      '<button type="button" class="btn btn-primary" data-sa-act="ia-open">Abrir asistente</button>' +
      '<button type="button" class="btn btn-outline" data-sa-act="ia-reindex">Reindexar docs</button>' +
      '<button type="button" class="btn btn-outline" data-sa-act="ia-tier">Ver tier IA</button>' +
    '</div>';
    html += '<div style="margin-top:12px;border-top:1px solid #ddd;padding-top:12px;">' +
      '<h4 style="margin:0 0 8px;">Chat con la IA</h4>' +
      '<textarea id="sa-chat-input" rows="3" placeholder="Escriba su pregunta…" style="width:100%;box-sizing:border-box;border:1px solid #ddd;border-radius:8px;padding:8px;font:inherit;"></textarea>' +
      '<div style="margin:8px 0;display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn-primary" data-sa-act="ia-chat-send">Preguntar</button><button type="button" class="btn btn-outline" data-sa-act="probar">Ejecutar pruebas (modo prueba)</button></div>' +
      '<div id="sa-chat-out" style="white-space:pre-wrap;font-size:0.9rem;color:#1a1a2e;min-height:24px;"></div>' +
    '</div>';
    // Model manager mount point
    html += '<div id="sa-ia-out" style="font-size:0.85rem;color:#b8b8c2;margin-bottom:8px;"></div>' +
      '<div id="sa-ai-model-mgr" style="margin-top:12px;"></div>';
    return html;
  }

  function renderIdentidad() {
    return '<p style="color:#b8b8c2;">Identidad y logos de la plataforma y de cada negocio.</p>' +
      '<button type="button" class="btn btn-outline" onclick="window._saCerrarYNavegar(\'super-admin-identidad\')">Ir a Identidad</button>';
  }

  function renderAuditoria() {
    return '<p style="color:#b8b8c2;">Eventos de auditoría de la plataforma.</p>' +
      '<button type="button" class="btn btn-outline" onclick="window._saCerrarYNavegar(\'auditoria\')">Ir a Auditoría</button>';
  }

  function renderActualizaciones() {
    return '<p style="color:#b8b8c2;">Estado y actualizaciones del sistema.</p>' +
      '<button type="button" class="btn btn-outline" onclick="window._saCerrarYNavegar(\'actualizaciones-sistema\')">Ir a Actualizaciones</button>';
  }

  var IA_MODEL = 'nemotron-3.5-bolt:e4b';
  var IA_URL = 'http://127.0.0.1:11434/api/chat';

  function iaMenusTexto() {
    var vistos = {};
    var lineas = [];
    document.querySelectorAll('[data-page]').forEach(function (el) {
      var pagina = el.getAttribute('data-page');
      var lab = el.querySelector('.nav-item-label');
      var nombre = lab ? lab.textContent.trim() : '';
      if (!pagina || !nombre || vistos[pagina]) return;
      vistos[pagina] = true;
      lineas.push('- ' + nombre + ' (página: ' + pagina + ')');
    });
    return lineas.join('\n');
  }

  function iaPregunta(pregunta) {
    var sistema = 'Eres el asistente del sistema POS BONA. Responde en español, breve y claro. ' +
      'No inventes menús ni pasos: si no sabes algo del sistema, dilo. Menús disponibles:\n' + iaMenusTexto();
    return fetch(IA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: IA_MODEL, stream: false, messages: [{ role: 'system', content: sistema }, { role: 'user', content: pregunta }] })
    }).then(function (r) {
      if (!r.ok) throw new Error('la IA respondió ' + r.status);
      return r.json();
    }).then(function (j) {
      return (j.message && j.message.content) ? j.message.content : 'Sin respuesta.';
    });
  }

  function pruebaActiva() {
    return !!(global.CrozzoModoPrueba && global.CrozzoModoPrueba.activo());
  }

  function saAct(name) {
    var H = global.CrozzoHoneypotJaula;
    if (name === 'prueba-toggle') {
      if (!global.CrozzoModoPrueba) return;
      if (pruebaActiva()) global.CrozzoModoPrueba.desactivar();
      else global.CrozzoModoPrueba.activar();
      renderConsole();
      return;
    }
    if (name === 'probar') {
      var salidaP = document.getElementById('sa-chat-out');
      if (!salidaP || !global.CrozzoProbador) return;
      if (!pruebaActiva()) { salidaP.textContent = 'Active primero el modo prueba.'; return; }
      salidaP.textContent = 'Ejecutando pruebas…';
      global.CrozzoProbador.ejecutar().then(function (rep) {
        salidaP.textContent = global.CrozzoProbador.textoReporte(rep);
      });
      return;
    }
    if (name === 'ia-chat-send') {
      var inp = document.getElementById('sa-chat-input');
      var q = inp ? inp.value.trim() : '';
      var salida = document.getElementById('sa-chat-out');
      if (!q || !salida) return;
      salida.textContent = 'Pensando…';
      iaPregunta(q).then(function (t) { salida.textContent = t; }).catch(function (err) {
        salida.textContent = 'No se pudo consultar la IA: ' + ((err && err.message) || err) + '. Revise que Ollama esté abierto.';
      });
      return;
    }
    var out = function (id, msg) { var e = document.getElementById(id); if (e) e.textContent = msg; };
    if (name === 'honeypot-export') {
      if (!H) return;
      console.log(H.exportarLog());
      out('sa-honeypot-out', 'Log exportado a consola.');
    } else if (name === 'honeypot-clear') {
      if (H && prompt('Escriba CONFIRMAR para continuar') === 'CONFIRMAR') { H.limpiarLogs(); out('sa-honeypot-out', 'Logs limpiados.'); }
    } else if (name === 'honeypot-disable') {
      if (H && prompt('Escriba CONFIRMAR para continuar') === 'CONFIRMAR') { H.desactivar(); out('sa-honeypot-out', 'Jaula desactivada.'); }
    } else if (name === 'ia-open') {
      if (global.CrozzoAiAssistant) global.CrozzoAiAssistant.open();
    } else if (name === 'ia-reindex') {
      var R = global.CrozzoAiActionRegistry;
      if (!R) return;
      out('sa-ia-out', 'En curso…');
      R.execute('reindex_rag').then(function (r) {
        out('sa-ia-out', (r && r.result) ? r.result : (r && r.error ? 'Error: ' + r.error : 'Completado'));
      }).catch(function (err) { out('sa-ia-out', 'Error: ' + ((err && err.message) || err)); });
    } else if (name === 'ia-tier') {
      var P = global.CrozzoAiDeviceProfile;
      if (P) alert('Tier: ' + P.getTier() + ' | Modelo: ' + P.recommendedModel(P.getTier()));
    }
  }

  function wireTabs() {
    var consoleEl = document.getElementById(CONSOLE_ID);
    if (!consoleEl) return;
    consoleEl.querySelectorAll('[data-sa-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        _activeTab = btn.getAttribute('data-sa-tab');
        try { sessionStorage.setItem('crozzo_sa_tab', _activeTab); } catch (_) {}
        renderConsole();
      });
    });
  }

  function cerrarConsola() {
    try {
      if (global.CrozzoTimers && typeof global.CrozzoTimers.clear === 'function') {
        global.CrozzoTimers.clear('superAdminKpis');
      }
    } catch (_) {}
    var el = document.getElementById(CONSOLE_ID);
    if (el) el.remove();
  }
  global._saCerrarYNavegar = function (page) {
    cerrarConsola();
    if (typeof navigateTo === 'function') navigateTo(page);
  };
  global._saCerrarYAbrirDeploy = function () {
    cerrarConsola();
    if (global.CrozzoDeploymentCenter && typeof global.CrozzoDeploymentCenter.abrir === 'function') {
      global.CrozzoDeploymentCenter.abrir();
    }
  };

  function renderConsole() {
    var existing = document.getElementById(CONSOLE_ID);
    if (existing) existing.remove();
    var overlay = document.createElement('div');
    overlay.id = CONSOLE_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;animation:saFadeIn .25s ease;';
    var styleEl = document.createElement('style');
    styleEl.textContent = '@keyframes saFadeIn{from{opacity:0}to{opacity:1}}' +
      '#' + CONSOLE_ID + ' .sa-card{background:#fff;border:1px solid #ddd;border-radius:22px;padding:28px;max-width:960px;width:96%;max-height:90vh;overflow-y:auto;box-shadow:0 40px 100px rgba(0,0,0,0.4);color:#1a1a2e;position:relative;}' +
      '#' + CONSOLE_ID + ' .sa-card::before{content:"";position:absolute;top:0;left:0;right:0;height:3px;background:#1a1a2e;border-radius:22px 22px 0 0;}' +
      '#' + CONSOLE_ID + ' .sa-card::after{display:none;}' +
      '#' + CONSOLE_ID + ' h2{color:#1a1a2e;font-weight:700;}' +
      '#' + CONSOLE_ID + ' h3{color:#1a1a2e;}' +
      '#' + CONSOLE_ID + ' p{color:#555;}' +
      '#' + CONSOLE_ID + ' .btn-outline{background:#fff!important;color:#1a1a2e!important;border:1px solid #ddd!important;border-radius:10px!important;transition:all .18s ease;}' +
      '#' + CONSOLE_ID + ' .btn-outline:hover{background:#f1f3f5!important;border-color:#1a1a2e!important;}' +
      '#' + CONSOLE_ID + ' .btn-primary{background:#1a1a2e!important;color:#fff!important;border:none!important;border-radius:10px!important;box-shadow:0 2px 8px rgba(0,0,0,0.15);}' +
      '#' + CONSOLE_ID + ' .btn-sm{font-size:0.75rem;padding:4px 10px;}' +
      '#' + CONSOLE_ID + ' [data-sa-tab]{transition:all .18s ease;}';
    overlay.appendChild(styleEl);
    var card = document.createElement('div');
    card.className = 'sa-card';
    card.style.maxWidth = 'min(960px, 96vw)';
    card.innerHTML = CrozzoSanitize.sanitizeHtml(
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;position:relative;z-index:1;">' +
        '<div style="display:flex;align-items:center;gap:12px;">' +
          '<span style="display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:12px;background:#1a1a2e;box-shadow:0 4px 12px rgba(0,0,0,0.15);font-size:1.3rem;">🛡️</span>' +
          '<div>' +
            '<h2 style="margin:0;font-size:1.35rem;font-weight:700;letter-spacing:0.02em;">Consola Super Admin</h2>' +
            '<p style="margin:2px 0 0;font-size:0.72rem;color:#888;letter-spacing:0.08em;text-transform:uppercase;">Centro de control de plataforma</p>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<button type="button" data-sa-act="prueba-toggle" style="padding:8px 14px;border:1px solid #1a1a2e;border-radius:10px;background:' + (pruebaActiva() ? '#f1c40f' : '#fff') + ';color:#1a1a2e;cursor:pointer;font-weight:600;">' + (pruebaActiva() ? 'Salir del modo prueba' : 'Activar modo prueba') + '</button>' +
          '<button type="button" id="saClose" style="padding:8px 14px;border:1px solid #ddd;border-radius:10px;background:#fff;color:#e74c3c;cursor:pointer;font-weight:600;transition:all .18s ease;">✕ Cerrar</button>' +
        '</div>' +
      '</div>' +
      getKpiHtml() +
      renderTabs() +
      '<div id="sa-content" style="margin-top:16px;position:relative;z-index:1;">' + renderTabContent() + '</div>'
    );
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-sa-act]') : null;
      if (btn && overlay.contains(btn)) saAct(btn.getAttribute('data-sa-act'));
    });
    document.getElementById('saClose').onclick = function () { overlay.remove(); };
    wireTabs();
    if (_activeTab === 'negocios') cargarNegocios();
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); cerrarConsola(); }
    }, { once: true });
    // Mount model manager if on IA tab
    if (_activeTab === 'ia') {
      try {
        if (global.CrozzoAiModelManager && typeof global.CrozzoAiModelManager.mount === 'function') {
          var mgrRoot = document.getElementById('sa-ai-model-mgr');
          if (mgrRoot) global.CrozzoAiModelManager.mount(mgrRoot);
        }
      } catch (_) {}
    }
  }

  function abrir() {
    if (!isSuperAdmin()) {
      if (typeof showToast === 'function') showToast('Solo Super Admin puede acceder.', 'warning');
      return;
    }
    try {
      var saved = sessionStorage.getItem('crozzo_sa_tab');
      if (saved && ['negocios','despliegue','diagnostico','honeypot','ia','identidad','auditoria','actualizaciones'].indexOf(saved) >= 0) {
        _activeTab = saved;
      }
    } catch (_) {}
    renderConsole();
  }

  var ENTRY_ID = 'saEntryBtn';
  function asegurarBotonEntrada() {
    var existente = document.getElementById(ENTRY_ID);
    var mostrar = isSuperAdmin() && !document.getElementById(CONSOLE_ID);
    if (mostrar && !existente) {
      var b = document.createElement('button');
      b.id = ENTRY_ID;
      b.type = 'button';
      b.textContent = '🛡️ Consola Super Admin';
      b.style.cssText = 'position:fixed;top:6px;left:50%;transform:translateX(-50%);z-index:99998;padding:4px 12px;border:none;border-radius:999px;background:#1a1a2e;color:#fff;font-weight:600;font-size:0.75rem;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.3);opacity:0.9;';
      b.onclick = function () { abrir(); };
      document.body.appendChild(b);
    } else if (!mostrar && existente) {
      existente.remove();
    }
  }
  setInterval(asegurarBotonEntrada, 1000);

  global.CrozzoSuperAdminConsole = { abrir: abrir };
  // Keep backward compat
  global.CrozzoSuperAdminMenu = global.CrozzoSuperAdminMenu || {};
  global.crozzoShowSuperAdminMenu = function () { abrir(); };

  try {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { /* ready */ }, { once: true });
    }
  } catch (_) {}
})(typeof window !== 'undefined' ? window : globalThis);