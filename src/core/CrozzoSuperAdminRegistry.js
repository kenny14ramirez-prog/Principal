/**
 * CrozzoSuperAdminRegistry — Registro declarativo de acciones del Super Admin.
 * Fuente única de verdad para la consola, la paleta Ctrl+K y el grupo lateral.
 * Cada acción declara: id, etiqueta, pestaña, módulo requerido, handler.
 */
(function (global) {
  'use strict';

  var ACCIONES = [
    { id: 'negocios-listar', etiqueta: 'Listar negocios', pestana: 'negocios', requiere: 'CrozzoSuperAdminCentral', run: function () { if (typeof cargarNegocios === 'function') cargarNegocios(); } },
    { id: 'negocios-registrar', etiqueta: '+ Registrar negocio', pestana: 'negocios', requiere: 'CrozzoSuperAdminCentral', run: function () { if (typeof global._saAbrirForm === 'function') global._saAbrirForm('registro'); } },
    { id: 'negocios-acceder', etiqueta: 'Acceder a existente', pestana: 'negocios', requiere: 'CrozzoSuperAdminCentral', run: function () { if (typeof global._saAbrirForm === 'function') global._saAbrirForm('acceso'); } },
    { id: 'negocios-ver', etiqueta: 'Ver negocio (solo lectura)', pestana: 'negocios', requiere: 'CrozzoSuperAdminCentral', run: function (id) { if (typeof global._samAccederNegocio === 'function') global._samAccederNegocio(id); } },
    { id: 'despliegue-abrir', etiqueta: 'Abrir centro de despliegue', pestana: 'despliegue', requiere: 'CrozzoDeploymentCenter', run: function () { if (global.CrozzoDeploymentCenter && typeof global.CrozzoDeploymentCenter.abrir === 'function') global.CrozzoDeploymentCenter.abrir(); } },
    { id: 'diagnostico-ejecutar', etiqueta: 'Ejecutar diagnóstico', pestana: 'diagnostico', requiere: 'crozzoDiagComunicacion', run: function () { if (typeof global._saDiag === 'function') global._saDiag(); } },
    { id: 'diagnostico-readiness', etiqueta: 'Readiness', pestana: 'diagnostico', requiere: 'crozzoRunProductionReadiness', run: function () { if (typeof global._saReadiness === 'function') global._saReadiness(); } },
    { id: 'honeypot-exportar', etiqueta: 'Exportar log honeypot', pestana: 'honeypot', requiere: 'CrozzoHoneypotJaula', run: function () { if (global.CrozzoHoneypotJaula && typeof global.CrozzoHoneypotJaula.exportarLog === 'function') { var l = global.CrozzoHoneypotJaula.exportarLog(); console.log(l); alert('Log exportado a consola'); } } },
    { id: 'honeypot-limpiar', etiqueta: 'Limpiar logs honeypot', pestana: 'honeypot', requiere: 'CrozzoHoneypotJaula', run: function () { if (global.CrozzoHoneypotJaula && typeof global.CrozzoHoneypotJaula.limpiarLogs === 'function') { if (prompt('Escriba CONFIRMAR para continuar') === 'CONFIRMAR') { global.CrozzoHoneypotJaula.limpiarLogs(); alert('Logs limpiados'); } } } },
    { id: 'honeypot-desactivar', etiqueta: 'Desactivar jaula', pestana: 'honeypot', requiere: 'CrozzoHoneypotJaula', run: function () { if (global.CrozzoHoneypotJaula && typeof global.CrozzoHoneypotJaula.desactivar === 'function') { if (prompt('Escriba CONFIRMAR para continuar') === 'CONFIRMAR') { global.CrozzoHoneypotJaula.desactivar(); alert('Jaula desactivada'); } } } },
    { id: 'ia-abrir', etiqueta: 'Abrir asistente IA', pestana: 'ia', requiere: 'CrozzoAiAssistant', run: function () { if (global.CrozzoAiAssistant && typeof global.CrozzoAiAssistant.open === 'function') global.CrozzoAiAssistant.open(); } },
    { id: 'ia-reindex', etiqueta: 'Reindexar docs', pestana: 'ia', requiere: 'CrozzoAiActionRegistry', run: function () { if (global.CrozzoAiActionRegistry && typeof global.CrozzoAiActionRegistry.execute === 'function') { var el = document.getElementById('sa-ia-out'); if (el) el.textContent = 'En curso…'; global.CrozzoAiActionRegistry.execute('reindex_rag').then(function (r) { if (el) el.textContent = (r && r.result) ? r.result : (r && r.error ? 'Error: ' + r.error : 'Completado'); }).catch(function (e) { if (el) el.textContent = 'Error: ' + ((e && e.message) || e); }); } } },
    { id: 'ia-tier', etiqueta: 'Ver tier IA', pestana: 'ia', requiere: 'CrozzoAiDeviceProfile', run: function () { if (global.CrozzoAiDeviceProfile && typeof global.CrozzoAiDeviceProfile.getTier === 'function') { alert('Tier: ' + global.CrozzoAiDeviceProfile.getTier() + ' | Modelo: ' + global.CrozzoAiDeviceProfile.recommendedModel(global.CrozzoAiDeviceProfile.getTier())); } } },
    { id: 'identidad-ir', etiqueta: 'Ir a Identidad', pestana: 'identidad', requiere: null, run: function () { if (typeof global._saCerrarYNavegar === 'function') global._saCerrarYNavegar('super-admin-identidad'); } },
    { id: 'auditoria-ir', etiqueta: 'Ir a Auditoría', pestana: 'auditoria', requiere: null, run: function () { if (typeof global._saCerrarYNavegar === 'function') global._saCerrarYNavegar('auditoria'); } },
    { id: 'updates-ir', etiqueta: 'Ir a Actualizaciones', pestana: 'actualizaciones', requiere: null, run: function () { if (typeof global._saCerrarYNavegar === 'function') global._saCerrarYNavegar('actualizaciones-sistema'); } },
  ];

  function disponible(requiere) {
    if (!requiere) return true;
    if (requiere === 'crozzoDiagComunicacion') return typeof global.crozzoDiagComunicacion === 'function';
    if (requiere === 'crozzoRunProductionReadiness') return typeof global.crozzoRunProductionReadiness === 'function';
    return typeof global[requiere] !== 'undefined';
  }

  function listar(pestaña) {
    if (!pestaña) return ACCIONES.slice();
    return ACCIONES.filter(function (a) { return a.pestaña === pestaña; });
  }

  function estado(id) {
    var a = ACCIONES.find(function (x) { return x.id === id; });
    if (!a) return { disponible: false, motivo: 'acción no registrada' };
    if (disponible(a.requiere)) return { disponible: true };
    return { disponible: false, motivo: 'módulo ' + a.requiere + ' no cargado' };
  }

  global.CrozzoSuperAdminRegistry = {
    acciones: ACCIONES,
    listar: listar,
    estado: estado,
    disponible: disponible,
  };
})(typeof window !== 'undefined' ? window : globalThis);
