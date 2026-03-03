// ========== CONFIGURACIÓN API ==========
const API_URL = "php/api.php";

// ========== VARIABLES GLOBALES ==========
let rows = [];
let allInformes = []; // Array de informes
let informesReporteActual = []; // Informes del reporte actual filtrado
let informeActualId = null; // ID del informe actual
let chartAsegurado, chartSexo, chartEdad, chartPatologia;
const SERVER_IP = "192.168.1.11"; // IP Esperada para funcionamiento completo

function esModoArchivo() {
  return window.location.protocol === 'file:';
}

// ========== FUNCIONES DE API ==========
// ========== GESTIÓN DE ALMACENAMIENTO SEGURO (Anti-Error) ==========
const STORAGE_KEY = 'medico_offline_data';
let memoryFallback = []; // Memoria temporal si localStorage falla

function guardarOffline(informe) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let pendientes = raw ? JSON.parse(raw) : [];
    const index = pendientes.findIndex(p => p.fecha === informe.fecha && p.encabezado.medico === informe.encabezado.medico);
    if (index >= 0) pendientes[index] = informe;
    else pendientes.push(informe);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pendientes));
  } catch (e) {
    console.warn("Storage bloqueado, usando memoria temporal.");
    memoryFallback.push(informe);
  }
  verificarPendientes();
}

function obtenerPendientes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return memoryFallback;
  }
}

function eliminarPendiente(index) {
  try {
    let pendientes = obtenerPendientes();
    pendientes.splice(index, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pendientes));
  } catch (e) {
    memoryFallback.splice(index, 1);
  }
  verificarPendientes();
}

function verificarPendientes() {
  const pendientes = obtenerPendientes();
  const btnSync = document.getElementById('btnSincronizar');
  const banner = document.getElementById('offlineBanner');

  if (pendientes.length > 0) {
    if (!btnSync) {
      // Crear botón si no existe, idealmente en la barra de botones
      // Pero lo haremos aparecer dinámicamente
    }
    // Mostrar notificación visual
    if (banner) {
      banner.style.display = 'block';
      banner.style.display = 'block';
      banner.innerHTML = `
                    ⚠️ <b>MODO OFFLINE:</b> Tienes <b>${pendientes.length}</b> informe(s) guardado(s) localmente porque no hubo conexión.
                    <button class="btn" onclick="verDetallesOffline()" style="margin-left:10px; padding: 4px 10px; background: #6c757d; color: white;">👁️ Ver Listado Pendiente</button>
                    <button class="btn success" onclick="sincronizarAhora()" style="margin-left:10px; padding: 4px 10px;">☁️ Intentar Subir Ahora</button>
                    <br><small style="font-size: 11px;">No borres el historial del navegador hasta que se sincronicen.</small>
                  `;
    }
  } else {
    if (banner) banner.style.display = 'none';
  }
}

function verDetallesOffline() {
  const pendientes = obtenerPendientes();
  const modal = document.getElementById('modalOffline');
  const tbody = document.getElementById('tbodyOffline');
  const titulo = document.getElementById('tituloOffline');

  tbody.innerHTML = '';
  titulo.textContent = `📋 Informes Locales Pendientes (${pendientes.length})`;

  if (pendientes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No hay informes pendientes.</td></tr>';
  }

  pendientes.forEach((informe, idx) => {
    const rows = informe.rows || [];
    const enc = informe.encabezado || {};
    const fecha = informe.fecha;
    const medico = enc.medico || 'Sin Médico';
    const servicio = enc.servicio || '';

    // Fila de Encabezado de Agrupación
    const trHead = document.createElement('tr');
    trHead.style.background = '#e9ecef';
    trHead.innerHTML = `
                  <td colspan="10" style="padding: 10px;">
                     <strong>📅 Fecha: ${fecha}</strong> | 
                     <strong>👨‍⚕️ Médico: ${medico}</strong> | 
                     🏥 Servicio: ${servicio}
                     <span style="float:right">
                        📦 ${rows.length} Pacientes
                        <button class="btn" style="padding: 2px 6px; font-size: 10px; margin-left: 10px; background: #ffc107; color: black;" onclick="cargarOfflineParaEdicion(${idx})">✏️ Editar en Diario</button>
                        <button class="btn danger" style="padding: 2px 6px; font-size: 10px; margin-left: 5px;" onclick="eliminarPendiente(${idx})">❌ Borrar Local</button>
                     </span>
                  </td>
              `;
    tbody.appendChild(trHead);

    // Filas de pacientes
    /* Cabecera interna */
    const trSubHeader = document.createElement('tr');
    trSubHeader.className = 'sub-header';
    trSubHeader.style.fontSize = '11px';
    trSubHeader.style.color = '#555';
    trSubHeader.innerHTML = `
                 <td>N°</td>
                 <td>Nombre</td>
                 <td>Matrícula</td>
                 <td>Edad</td>
                 <td>Sexo</td>
                 <td>Tipo</td>
                 <td>Patología</td>
                 <td>Diagnóstico</td>
                 <td colspan="2">Laboratorio</td>
              `;
    tbody.appendChild(trSubHeader);

    rows.forEach((p, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
                     <td>${i + 1}</td>
                     <td>${p.nombre || ''}</td>
                     <td>${p.matricula || ''}</td>
                     <td>${p.edad || ''}</td>
                     <td>${p.sexo || ''}</td>
                     <td>${p.tipoAsegurado || ''}</td>
                     <td>${p.patologia || ''}</td>
                     <td>${p.diagnostico || ''}</td>
                     <td colspan="2">${p.laboratorio || ''}</td>
                  `;
      tbody.appendChild(tr);
    });
  });

  modal.style.display = 'block';
}

function cerrarModalOffline() {
  document.getElementById('modalOffline').style.display = 'none';
}

function cargarOfflineParaEdicion(index) {
  const pendientes = obtenerPendientes();
  const informe = pendientes[index];

  if (!informe) return;

  if (!confirm('¿Desea cargar este informe local para editarlo?\n\nLos datos actuales de la pantalla "Informe Diario" serán reemplazados.')) return;

  // Cargar datos
  const enc = informe.encabezado || {};
  document.getElementById("servicio").value = enc.servicio || "";
  document.getElementById("medico").value = enc.medico || "";
  document.getElementById("horas").value = enc.horas || "";

  // Fecha
  if (informe.fecha) {
    document.getElementById("dia").value = informe.fecha;
    document.getElementById("fechaDia").value = informe.fecha; // Sincronizar filtro también
  }

  document.getElementById("clave").value = enc.clave || "";
  document.getElementById("enfermera").value = enc.enfermera || "";

  rows = informe.rows || [];
  renderTable();

  // IMPORTANTE: Mantener el ID para que si se guarda de nuevo, se actualice (si tenía ID)
  // O si era nuevo (null), se mantenga para INSERT
  informeActualId = informe.id || null;

  cerrarModalOffline();
  mostrarVista('diario');
  alert('✅ Informe cargado LOCALMENTE.\n\nPuede realizar cambios y dar clic en "Guardar Informe del Día".\n\nSi la conexión sigue fallando, se actualizará la copia local.');
}

// Cerrar si clic fuera
window.onclick = function (event) {
  const modal = document.getElementById('modalOffline');
  if (event.target == modal) {
    modal.style.display = "none";
  }
}


async function sincronizarAhora() {
  const pendientes = obtenerPendientes();
  if (pendientes.length === 0) return;

  const btn = document.querySelector('#offlineBanner button');
  if (btn) { btn.disabled = true; btn.textContent = "⏳ Subiendo..."; }

  let subidos = 0;
  let errores = 0;

  // Procesar secuencialmente
  for (let i = 0; i < pendientes.length; i++) {
    const informe = pendientes[i];
    try {
      console.log(`Intentando sincronizar informe del ${informe.fecha}...`);
      const response = await fetch(`${API_URL}?action=guardarInforme`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(informe),
      });
      const result = await response.json();

      if (result.success) {
        subidos++;
        // Marcar para eliminar (no podemos eliminar del array que iteramos, así que mejor vaciamos y reescribimos los fallidos luego)
        informe._syncSuccess = true;
      } else {
        errores++;
      }
    } catch (e) {
      console.error("Error sync:", e);
      errores++;
    }
  }

  // Filtrar los que NO se subieron
  const restantes = pendientes.filter(p => !p._syncSuccess);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(restantes));

  verificarPendientes();

  if (subidos > 0 && errores === 0) {
    alert(`✅ ÉXITO: Se sincronizaron sus ${subidos} informes pendientes correctamente a la base de datos.`);
    cargarInformes(); // Refrescar lista visual
  } else if (subidos > 0 && errores > 0) {
    alert(`⚠️ PARCIAL: Se subieron ${subidos} informes, pero ${errores} fallaron aún. Verifique su conexión.`);
    cargarInformes();
  } else {
    alert(`❌ ERROR: No se pudo conectar con el servidor. Siguen guardados localmente.`);
  }
}


// ========== FUNCIONES DE API ==========
async function guardarInformeEnDB(fecha, encabezado, rows) {
  const payload = {
    id: informeActualId, // Si es nuevo será null
    fecha: fecha,
    encabezado: encabezado,
    rows: rows,
    timestamp_local: new Date().toISOString() // Metadata extra
  };

  try {
    const response = await fetch(`${API_URL}?action=guardarInforme`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    // Verificar si la respuesta es OK (status 200-299)
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const result = await response.json();

    if (result.success) {
      console.log("✅ Informe guardado en DB:", result);
      informeActualId = result.informe_id;
      alert(`✅ Informe guardado correctamente en la Base de Datos (RED).\nID: ${result.informe_id}`);
      cargarInformes();
      return true;
    } else {
      // El servidor respondió pero con error lógico (ej: validación)
      console.error("❌ Error lógico servidor:", result.error);
      alert("❌ EL SERVIDOR RECHAZÓ EL GUARDADO:\n\n" + result.error);
      return false;
    }

  } catch (error) {
    console.error("❌ Fallo de conexión, guardando local:", error);

    // === GUARDADO LOCAL (FALLBACK) ===
    guardarOffline(payload);

    alert("⚠️ SIN CONEXIÓN A LA RED PRIVADA\n\nEl sistema NO pudo conectar con la Base de Datos Central.\n\n✅ PERO NO SE PREOCUPE: Se ha guardado una COPIA LOCAL en este navegador.\n\nCuando arregle la dirección IP o la red mañana, aparecerá un aviso para 'Sincronizar' sus datos.");
    return true; // Retornamos true para limpiar la UI o simular éxito
  }
}

async function cargarInformeDesdeDB(id) {
  try {
    const response = await fetch(`${API_URL}?action=obtenerInforme&id=${id}`);
    const result = await response.json();

    if (result.success) {
      return {
        id: id,
        encabezado: result.encabezado,
        rows: result.rows.map((p) => ({
          nombre: p.nombre_completo,
          matricula: p.matricula,
          edad: p.edad,
          sexo: p.sexo,
          consulta: p.consulta,
          tipoAsegurado: p.tipo_asegurado,
          prescripciones: p.num_prescripciones,
          laboratorio: p.laboratorio,
          rayosx: p.rayos_x,
          transferencias: p.transferencias,
          otros: p.otros,
          patologia: p.patologia,
          diagnostico: p.diagnostico,
        })),
        encabezado: {
          ...result.encabezado,
          asegurados: result.encabezado.asegurados,
          titular: result.encabezado.titular,
          suplente: result.encabezado.suplente
        }
      };
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error cargando informe:", error);
    return null;
  }
}

async function cargarTodosInformesDesdeDB() {
  try {
    const response = await fetch(`${API_URL}?action=obtenerTodosInformes`);
    if (!response.ok) throw new Error("Error red");
    const result = await response.json();
    if (result.success) {
      return result.informes;
    }
    return [];
  } catch (error) {
    console.log("Modo Offline o Error Red al listar:", error);
    // Si estamos offline, podríamos mezclar con los locales para que se vean en lista? 
    // Por ahora devolvemos vacío o previos, pero no queremos confundir al usuario.
    // Mejor solo devolvemos vacío y dejamos que el banner de offline avise.
    return [];
  }
}

async function eliminarInformeEnDB(id) {
  try {
    const response = await fetch(`${API_URL}?action=eliminarInforme`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id }),
    });
    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error("Error eliminando informe:", error);
    return false;
  }
}

// ========== FUNCIONES DE DATOS ==========
function sampleRow() {
  return {
    nombre: "",
    matricula: "",
    edad: "",
    sexo: "",
    consulta: "",
    tipoAsegurado: "",
    prescripciones: "",
    laboratorio: "",
    rayosx: false,
    transferencias: "",
    otros: false,
    patologia: "",
    diagnostico: "",
  };
}

function cargarInformes() {
  cargarTodosInformesDesdeDB()
    .then((informes) => {
      allInformes = informes;
      console.log("✅ Lista DB actualizada:", allInformes.length);
      actualizarDatalistClaves(); // Actualizar sugerencias de claves
    })
    .catch((error) => {
      console.error("Error lista:", error);
      allInformes = [];
    })
    .finally(() => {
      verificarPendientes(); // Verificar siempre si hay locales
    });
}

function actualizarDatalistClaves() {
  const list = document.getElementById('clavesList');
  if (!list) return;

  // Claves fijas solicitadas por el usuario
  const fijas = ["p-7288577", "T402", "Q 5529799", "T-1187"];

  // Extraer claves únicas de allInformes
  const existentes = allInformes
    .map(i => i.clave)
    .filter(c => c && c.trim() !== "" && !fijas.includes(c));

  // Unir y quitar duplicados
  const todas = [...new Set([...fijas, ...existentes])];

  // Reconstruir datalist
  list.innerHTML = "";
  todas.forEach(clave => {
    const opt = document.createElement('option');
    opt.value = clave;
    list.appendChild(opt);
  });
}

// Backward compatibility (unused)
function guardarInformes() { return true; }

function getFechaActual() {
  const hoy = new Date();
  return hoy.toISOString().split("T")[0];
}

function setFechaActual() {
  document.getElementById("dia").value = getFechaActual();
  document.getElementById("fechaDia").value = getFechaActual();
}

// ========== FUNCIONES DE IMPRESIÓN ==========
/* Función de impresión mejorada: Mantiene el diseño (cajas) pero asegura los datos */
/* Función de impresión: Pasa valores DOM a atributos HTML para que se impriman */
function imprimirInformeDiario() {
  // Inputs
  document.querySelectorAll('input').forEach(el => {
    if (el.type === 'checkbox' || el.type === 'radio') {
      if (el.checked) el.setAttribute('checked', 'checked');
      else el.removeAttribute('checked');
    } else {
      el.setAttribute('value', el.value);
    }
  });
  // Textareas
  document.querySelectorAll('textarea').forEach(el => {
    el.textContent = el.value;
  });
  // Selects
  document.querySelectorAll('select').forEach(el => {
    Array.from(el.options).forEach(opt => {
      if (opt.selected) opt.setAttribute('selected', 'selected');
      else opt.removeAttribute('selected');
    });
  });

  window.print();
}

// ========== FUNCIONES DE IMPORTACIÓN / EXPORTACIÓN (MODO LOCAL) ==========
function descargarRespaldoJSON(data) {
  const nombreArchivo = `RESPALDO_${data.fecha}_${data.encabezado.medico.replace(/ /g, '_')}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  alert(`✅ DATOS GUARDADOS EN ARCHIVO.\n\nSe ha generado el archivo: "${nombreArchivo}"\n\nGuárdelo en una carpeta segura. Cuando entre al sistema con conexión al servidor (${SERVER_IP} o nombre de red), use el botón "📂 Importar Respaldo" para subir estos datos.`);
}

function procesarImportacion(input) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = JSON.parse(e.target.result);

      // Validar estructura básica
      if (!data.fecha || !data.rows || !data.encabezado) {
        throw new Error("Formato de archivo inválido.");
      }

      if (!confirm(`¿Desea IMPORTAR los datos del archivo "${file.name}"?\n\nFecha: ${data.fecha}\nMédico: ${data.encabezado.medico}\nPacientes: ${data.rows.length}\n\nEsto reemplazará lo que hay en pantalla actualmente.`)) {
        input.value = '';
        return;
      }

      // Cargar datos en pantalla
      document.getElementById("dia").value = data.fecha;
      document.getElementById("fechaDia").value = data.fecha;

      const enc = data.encabezado;
      document.getElementById("servicio").value = enc.servicio || "";
      document.getElementById("medico").value = enc.medico || "";
      document.getElementById("horas").value = enc.horas || "";
      document.getElementById("clave").value = enc.clave || "";
      document.getElementById("enfermera").value = enc.enfermera || "";

      rows = data.rows || [];
      renderTable();

      // Resetear ID porque esto viene de fuera, debe tratarse como nuevo insert o verificar existencia
      informeActualId = null;

      alert("✅ Datos importados correctamente.\n\nAhora presione '💾 Guardar Informe del Día' para subirlos a la base de datos.");

    } catch (err) {
      alert("❌ Error al leer el archivo: " + err.message);
    }
    input.value = ''; // Limpiar para permitir re-selección
  };
  reader.readAsText(file);
}


// ========== FUNCIONES DE VALIDACIÓN ==========
function esFilaVacia(row) {
  return !row.nombre && !row.matricula && !row.edad && !row.sexo &&
    !row.consulta && !row.tipoAsegurado && !row.prescripciones &&
    !row.laboratorio && !row.rayosx && !row.transferencias &&
    !row.otros && !row.patologia && !row.diagnostico;
}

function tieneFilasVacias() {
  return rows.some(row => esFilaVacia(row));
}

function obtenerFilasNoVacias() {
  return rows.filter(row => !esFilaVacia(row));
}

function eliminarUltimaFila() {
  if (rows.length === 0) {
    alert("⚠️ No hay filas para eliminar");
    return;
  }
  rows.pop();
  renderTable();
}

// ========== FUNCIONES DE TABLA ==========
function renderTable() {
  const tbody = document.getElementById("tbody");
  tbody.innerHTML = "";
  rows.forEach((r, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><input class="table-input" name="nombre" maxlength="60" value="${r.nombre || ""
      }"></td>
      <td><input class="table-input" maxlength="20" value="${r.matricula || ""
      }"></td>
      <td><input class="table-input" type="number" min="0" max="150" value="${r.edad || ""
      }"></td>
      <td>
        <select class="table-input no-arrow" name="sexo">
          <option value=""></option>
          <option value="M" ${r.sexo === "M" ? "selected" : ""}>M</option>
          <option value="F" ${r.sexo === "F" ? "selected" : ""}>F</option>
        </select>
      </td>
      <td>
        <select class="table-input">
          <option value=""></option>
          <option value="P" ${r.consulta === "P" ? "selected" : ""}>P</option>
          <option value="S" ${r.consulta === "S" ? "selected" : ""}>S</option>
        </select>
      </td>
      <td>
        <select class="table-input">
          <option value=""></option>
          <option value="Titular" ${r.tipoAsegurado === "Titular" ? "selected" : ""
      }>Titular</option>
          <option value="Beneficiario" ${r.tipoAsegurado === "Beneficiario" ? "selected" : ""
      }>Beneficiario</option>
          <option value="Universitario" ${r.tipoAsegurado === "Universitario" ? "selected" : ""
      }>Universitario</option>
          <option value="Particular" ${r.tipoAsegurado === "Particular" ? "selected" : ""
      }>Particular</option>
        </select>
      </td>
      <td><input class="table-input" type="number" min="0" max="99" value="${r.prescripciones || ""
      }"></td>
      <td>
        <select class="table-input">
          <option value=""></option>
          <option value="Sí" ${r.laboratorio === "Sí" ? "selected" : ""
      }>Sí</option>
          <option value="No" ${r.laboratorio === "No" ? "selected" : ""
      }>No</option>
        </select>
      </td>
      <td><input type="checkbox" ${r.rayosx ? "checked" : ""}></td>
      <td>
        <select class="table-input">
          <option value=""></option>
          <option value="Sí" ${r.transferencias === "Sí" ? "selected" : ""
      }>Sí</option>
          <option value="No" ${r.transferencias === "No" ? "selected" : ""
      }>No</option>
        </select>
      </td>
      <td><input type="checkbox" ${r.otros ? "checked" : ""}></td>
      <td>
        <select class="table-input print-hide" name="patologia" style="min-width: 180px;">
          <option value=""></option>
          <option ${r.patologia === "Enfermedades del Sistema Respiratorio"
        ? "selected"
        : ""
      }>Enfermedades del Sistema Respiratorio</option>
          <option ${r.patologia === "Afecciones del Sistema Digestivo" ? "selected" : ""
      }>Afecciones del Sistema Digestivo</option>
          <option ${r.patologia === "Afecciones Musculo Esqueleticas" ? "selected" : ""
      }>Afecciones Musculo Esqueleticas</option>
          <option ${r.patologia ===
        "Enfermedades del Sistema Nervioso Central y Pereferico"
        ? "selected"
        : ""
      }>Enfermedades del Sistema Nervioso Central y Pereferico</option>
          <option ${r.patologia === "Enfermedades Renales" ? "selected" : ""
      }>Enfermedades Renales</option>
          <option ${r.patologia === "Enfermedades Gineco - Obstétricas"
        ? "selected"
        : ""
      }>Enfermedades Gineco - Obstétricas</option>
          <option ${r.patologia === "Enfermedades de la Piel y Faneras"
        ? "selected"
        : ""
      }>Enfermedades de la Piel y Faneras</option>
          <option ${r.patologia === "Afecciones Osteoarticuladas" ? "selected" : ""
      }>Afecciones Osteoarticuladas</option>
          <option ${r.patologia === "Afecciones Metabólicas y Endocrinológicas"
        ? "selected"
        : ""
      }>Afecciones Metabólicas y Endocrinológicas</option>
          <option ${r.patologia === "Afecciones Oftalmologicas" ? "selected" : ""
      }>Afecciones Oftalmologicas</option>
          <option ${r.patologia === "Afecciones del Sistema Cardiovascular"
        ? "selected"
        : ""
      }>Afecciones del Sistema Cardiovascular</option>
          <option ${r.patologia === "Control Prenatal" ? "selected" : ""
      }>Control Prenatal</option>
          <option ${r.patologia === "Otras Patologias" ? "selected" : ""
      }>Otras Patologias</option>
        </select>
        <span class="print-text" style="display:none;">${r.patologia || ""}</span>
      </td>
      <td>
        <input class="table-input print-hide" name="diagnostico" value="${r.diagnostico || ""}">
        <span class="print-text" style="display:none;">${r.diagnostico || ""}</span>
      </td>
    `;

    tr.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", () => {
        const inputs = tr.querySelectorAll("input, select");
        rows[idx] = {
          nombre: inputs[0].value,
          matricula: inputs[1].value,
          edad: inputs[2].value,
          sexo: inputs[3].value,
          consulta: inputs[4].value,
          tipoAsegurado: inputs[5].value,
          prescripciones: inputs[6].value,
          laboratorio: inputs[7].value,
          rayosx: inputs[8].checked,
          transferencias: inputs[9].value,
          otros: inputs[10].checked,
          patologia: inputs[11].value,
          diagnostico: inputs[12].value,
        };
      });
    });

    tbody.appendChild(tr);
  });
}

// ========== FUNCIONES DE ESTADÍSTICAS ==========
function generarEstadisticas(rowsData = rows) {
  const stats = {
    titular: 0, beneficiario: 0, universitario: 0, particular: 0,
    masc: 0, fem: 0,
    consultaP: 0, consultaS: 0,
    edad: [0, 0, 0, 0, 0, 0],
    patologia: Array(13).fill(0)
  };

  // Arrays de textos para referenciar índices
  const patologiasLista = [
    "Enfermedades del Sistema Respiratorio",
    "Afecciones del Sistema Digestivo",
    "Afecciones Musculo Esqueleticas",
    "Enfermedades del Sistema Nervioso Central y Pereferico",
    "Enfermedades Renales",
    "Enfermedades Gineco - Obstétricas",
    "Enfermedades de la Piel y Faneras",
    "Afecciones Osteoarticuladas",
    "Afecciones Metabólicas y Endocrinológicas",
    "Afecciones Oftalmologicas",
    "Afecciones del Sistema Cardiovascular",
    "Control Prenatal",
    "Otras Patologias"
  ];

  rowsData.forEach(d => {
    // Tipo de Asegurado
    if (d.tipoAsegurado === 'Titular') stats.titular++;
    if (d.tipoAsegurado === 'Beneficiario') stats.beneficiario++;
    if (d.tipoAsegurado === 'Universitario') stats.universitario++;
    if (d.tipoAsegurado === 'Particular') stats.particular++;

    // Sexo
    if (d.sexo === 'M') stats.masc++;
    if (d.sexo === 'F') stats.fem++;

    // Tipo de Consulta
    if (d.consulta === 'P') stats.consultaP++;
    if (d.consulta === 'S') stats.consultaS++;

    // Edad
    const e = parseInt(d.edad) || 0;
    if (e < 1) stats.edad[0]++;
    else if (e >= 1 && e <= 4) stats.edad[1]++;
    else if (e >= 5 && e <= 14) stats.edad[2]++;
    else if (e >= 15 && e <= 44) stats.edad[3]++;
    else if (e >= 45 && e <= 64) stats.edad[4]++;
    else stats.edad[5]++;

    // Patologías
    if (d.patologia) {
      const idx = patologiasLista.indexOf(d.patologia);
      if (idx !== -1) {
        stats.patologia[idx]++;
      }
    }
  });

  // --- ACTUALIZAR TABLAS DE RESUMEN ---

  // 1. Tipo de Asegurado
  document.getElementById('tablaTitulares').textContent = stats.titular;
  document.getElementById('tablaBeneficiarios').textContent = stats.beneficiario;
  document.getElementById('tablaUniversitarios').textContent = stats.universitario;
  document.getElementById('tablaParticulares').textContent = stats.particular;
  document.getElementById('tablaTotal').textContent = rowsData.length;

  // 2. Tipo de Consulta
  document.getElementById('tablaConsultaP').textContent = stats.consultaP;
  document.getElementById('tablaConsultaS').textContent = stats.consultaS;

  // 3. Sexo
  document.getElementById('tablaSexoM').textContent = stats.masc;
  document.getElementById('tablaSexoF').textContent = stats.fem;

  // 4. Grupo Etario
  for (let i = 0; i < 6; i++) {
    document.getElementById(`tablaEdad${i}`).textContent = stats.edad[i];
  }
  document.getElementById('tablaEdadTotal').textContent = rowsData.length;

  // 5. Patologías
  let totalPatologias = 0;
  for (let i = 0; i < 13; i++) {
    document.getElementById(`tablaPatologia${i}`).textContent = stats.patologia[i];
    totalPatologias += stats.patologia[i];
  }
  document.getElementById('tablaPatologiaTotal').textContent = totalPatologias;

  // Generar Gráficos
  crearGraficos(stats);
}

function crearGraficos(stats) {
  // Destruir gráficos anteriores
  [chartAsegurado, chartSexo, chartEdad, chartPatologia].forEach(
    (ch) => ch && ch.destroy()
  );

  const ctxA = document.getElementById("chartAsegurado").getContext("2d");
  chartAsegurado = new Chart(ctxA, {
    type: "bar",
    data: {
      labels: ["Titular", "Beneficiario", "Universitario", "Particular"],
      datasets: [
        {
          data: [
            stats.titular,
            stats.beneficiario,
            stats.universitario,
            stats.particular,
          ],
          backgroundColor: ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } },
    },
  });

  const ctxS = document.getElementById("chartSexo").getContext("2d");
  chartSexo = new Chart(ctxS, {
    type: "pie",
    data: {
      labels: ["Masculino", "Femenino"],
      datasets: [
        {
          data: [stats.masc, stats.fem],
          backgroundColor: ["#1f77b4", "#ff69b4"],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "top" },
        datalabels: {
          formatter: (value, ctx) => {
            const total = ctx.chart.data.datasets[0].data.reduce(
              (a, b) => a + b,
              0
            );
            return total > 0
              ? ((value * 100) / total).toFixed(1) + "%"
              : "0%";
          },
          color: "#fff",
          font: { weight: "bold", size: 14 },
        },
      },
    },
    plugins: [ChartDataLabels],
  });

  const ctxE = document.getElementById("chartEdad").getContext("2d");
  chartEdad = new Chart(ctxE, {
    type: "bar",
    data: {
      labels: ["<1 año", "1-4", "5-14", "15-44", "45-64", "65+"],
      datasets: [
        {
          data: stats.edad,
          backgroundColor: "#17becf",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } },
    },
  });

  // Gráfico de Patologías
  const ctxP = document.getElementById("chartPatologia").getContext("2d");
  const patologiaLabels = [
    "Sist. Respiratorio",
    "Sist. Digestivo",
    "Musculo Esqueléticas",
    "Sist. Nervioso",
    "Renales",
    "Gineco-Obstétricas",
    "Piel y Faneras",
    "Osteoarticuladas",
    "Metabólicas/Endocr.",
    "Oftalmológicas",
    "Cardiovascular",
    "Control Prenatal",
    "Otras",
  ];

  chartPatologia = new Chart(ctxP, {
    type: "bar",
    data: {
      labels: patologiaLabels,
      datasets: [
        {
          data: stats.patologia,
          backgroundColor: [
            "#1f77b4",
            "#ff7f0e",
            "#2ca02c",
            "#d62728",
            "#9467bd",
            "#8c564b",
            "#e377c2",
            "#7f7f7f",
            "#bcbd22",
            "#17becf",
            "#ff9896",
            "#c5b0d5",
            "#c49c94",
          ],
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: "y",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: function (context) {
              const fullLabels = [
                "Enfermedades del Sistema Respiratorio",
                "Afecciones del Sistema Digestivo",
                "Afecciones Musculo Esqueleticas",
                "Enfermedades del Sistema Nervioso Central y Pereferico",
                "Enfermedades Renales",
                "Enfermedades Gineco - Obstétricas",
                "Enfermedades de la Piel y Faneras",
                "Afecciones Osteoarticuladas",
                "Afecciones Metabólicas y Endocrinológicas",
                "Afecciones Oftalmologicas",
                "Afecciones del Sistema Cardiovascular",
                "Control Prenatal",
                "Otras Patologias",
              ];
              return fullLabels[context[0].dataIndex];
            },
          },
        },
      },
      scales: {
        x: { beginAtZero: true },
        y: {
          ticks: {
            font: { size: 10 },
          },
        },
      },
    },
  });
}

// ========== FUNCIONES DE REPORTES ==========
function generarReporte() {
  const tipo = document.getElementById("tipoReporte").value;
  const resultDiv = document.getElementById("resultadoReporte");
  const summaryDiv = document.getElementById("reporteSummary");
  const tablaDiv = document.getElementById("tablaReporteContainer");
  const contenedorGlobal = document.getElementById("contenedorGlobal");
  const tableAgrupada = document.getElementById("tableAgrupada");

  // Resetear vistas
  contenedorGlobal.style.display = 'none';
  tableAgrupada.style.display = 'table';


  let informesFiltrados = [];
  let titulo = "";

  // Filtrado sobre el array allInformes
  if (tipo === "dia") {
    const fecha = document.getElementById("fechaDia").value;
    if (!fecha) {
      resultDiv.innerHTML = '<div class="alert alert-warning">⚠️ Seleccione una fecha</div>';
      return;
    }
    informesFiltrados = allInformes.filter(i => i.fecha === fecha);
    titulo = `Reporte del Día: ${fecha}`;

  } else if (tipo === "mes") {
    const mes = document.getElementById("mes").value;
    const anio = document.getElementById("anioMes").value;

    informesFiltrados = allInformes.filter(i => {
      const [y, m] = i.fecha.split("-");
      return y === anio && m === mes.padStart(2, "0");
    });

    const nombreMes = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"][mes - 1];
    titulo = `Reporte del Mes: ${nombreMes} ${anio}`;

  } else if (tipo === "anio") {
    const anio = document.getElementById("anioSelect").value;

    informesFiltrados = allInformes.filter(i => i.fecha.startsWith(anio));
    titulo = `Reporte del Año: ${anio}`;
  }

  // GUARDAR GLOBALMENTE
  informesReporteActual = informesFiltrados;

  if (informesFiltrados.length === 0) {
    resultDiv.innerHTML = `<div class="alert alert-info">ℹ️ No se encontraron informes para ${titulo}</div>`;
    summaryDiv.style.display = "none";
    tablaDiv.style.display = "none";
    summaryDiv.style.display = "none";
    tablaDiv.style.display = "none";
    document.getElementById("imprimirReporteBtn").style.display = "none";

    return;
  }

  // Calcular Totales Generales
  let totalPacientes = 0;
  informesFiltrados.forEach(i => totalPacientes += (parseInt(i.total_pacientes) || 0));

  document.getElementById("sumTotalPacientes").textContent = totalPacientes;

  // Calcular desglosado si es posible (ahora requeriría iterar filas, lo haremos en estadisticas globales)
  document.getElementById("sumTitulares").textContent = "-";
  document.getElementById("sumBeneficiarios").textContent = "-";
  document.getElementById("sumUniversitarios").textContent = "-";

  summaryDiv.style.display = "grid";
  tablaDiv.style.display = "block";
  summaryDiv.style.display = "grid";
  tablaDiv.style.display = "block";
  document.getElementById("imprimirReporteBtn").style.display = "inline-block";


  // Agrupar informes por médico
  // Agrupar informes por CLAVE (si existe) o por NOMBRE normalizado
  const informesPorMedico = {};
  informesFiltrados.forEach(info => {
    const encabezado = info.encabezado || {};
    const clave = encabezado.clave ? encabezado.clave.toString().trim() : "";
    const nombreRaw = info.medico || encabezado.medico || 'Sin nombre';

    // ID de agrupación: Prioridad CLAVE. Si no, Nombre en minúsculas.
    // Usamos un prefijo para distinguir: 'K:' para clave, 'N:' para nombre
    let idAgrupacion;
    if (clave) {
      idAgrupacion = 'K:' + clave;
    } else {
      idAgrupacion = 'N:' + nombreRaw.trim().toLowerCase();
    }

    if (!informesPorMedico[idAgrupacion]) {
      informesPorMedico[idAgrupacion] = {
        id: idAgrupacion,
        medico: nombreRaw, // Mantenemos el nombre original visual (del primero encontrado)
        clave: clave,
        totalPacientes: 0,
        informes: []
      };
    }

    // Actualizar nombre si el actual es "mejor" (ej: tiene más mayúsculas o es más largo?) 
    // O simplemente dejar el primero. Dejemos el primero por estabilidad.

    informesPorMedico[idAgrupacion].totalPacientes += parseInt(info.total_pacientes) || 0;
    informesPorMedico[idAgrupacion].informes.push(info);
  });

  // Crear tabla agrupada por médico
  const tbody = document.getElementById("tablaReporte");
  tbody.innerHTML = "";

  Object.values(informesPorMedico).forEach(grupo => {
    const tr = document.createElement("tr");

    const listaFechas = grupo.informes.map(info => {
      const ip = info.ip_origen ? `IP: ${info.ip_origen}` : '';
      // Formatear hora si existe
      let hora = '';
      if (info.fecha_creacion) {
        try { hora = new Date(info.fecha_creacion).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (e) { }
      }
      const metaInfo = [ip, hora].filter(Boolean).join(' • ');

      // Verificar si estamos en localhost para mostrar el botón de eliminar
      const esLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const botonEliminar = esLocalhost ? `<button class="btn danger" style="padding: 1px 5px; font-size: 10px;" onclick="eliminarInforme(${info.id})" title="Eliminar este informe">🗑️</button>` : '';

      return `<span style="display: inline-block; vertical-align: top; margin: 2px 5px; padding: 4px; background: #e9f0f8; border-radius: 4px; font-size: 11px; border: 1px solid #dcdcdc;">
              <div>${info.fecha} <b>(${info.total_pacientes} pac.)</b></div>
              <div style="font-size: 9px; color: #555; margin-bottom: 2px;">${metaInfo}</div>
              <div style="margin-top:2px;">
                  <button class="btn" style="padding: 1px 5px; font-size: 10px;" onclick="cargarInformeId(${info.id})" title="Cargar este informe">📂 Cargar</button>
                  ${botonEliminar}
              </div>
            </span>`;
    }).join("");

    tr.innerHTML = `
            <td><strong>${grupo.medico}</strong></td>
            <td><strong>${grupo.totalPacientes}</strong></td>
            <td style="text-align: left;">${listaFechas}</td>
            <td style="display: flex; flex-direction: column; gap: 5px;">
              <button class="btn accent" style="background-color: #6f42c1; color: white; font-size: 11px; padding: 4px;" onclick="verDetalleMedico('${grupo.id.replace(/'/g, "\\'")}', '${grupo.medico.replace(/'/g, "\\'")}')">
                 🌎 Ver Tabla Única
              </button>
              <span style="color: #666; font-size: 11px;">${grupo.informes.length} informe(s)</span>
            </td>
          `;
    tbody.appendChild(tr);
  });

  const numMedicos = Object.keys(informesPorMedico).length;
  resultDiv.innerHTML = `<div class="alert alert-success">✅ ${titulo} - ${informesFiltrados.length} informe(s) de ${numMedicos} médico(s) encontrado(s)</div>`;
}

function toggleVistaGlobal() {
  // Ya no se usa el botón global, esta función puede quedar como soporte o eliminarse.
  // Si se llamara, mostraría todos.
  renderTablaGlobal(null);
}

async function verDetalleMedico(idAgrupacion, nombreVisual) {
  await renderTablaGlobal(idAgrupacion, nombreVisual);
}

async function renderTablaGlobal(filtroId = null, nombreVisual = null) {
  const contenedorGlobal = document.getElementById("contenedorGlobal");
  const tableAgrupada = document.getElementById("tableAgrupada");
  // El boton ya no existe en la barra principal, creamos uno de "volver" dinámico o usamos uno existente en la vista global
  // Pero la logica original usaba el boton principal 'verTodoPeriodoBtn' para volver/toggle.
  // Ahora eliminamos ese boton. Necesitamos un botón "Volver" DENTRO de la vista global.

  // Crear botón de volver si no existe en el contenedor global
  let btnVolver = document.getElementById('btnVolverGlobal');
  if (!btnVolver) {
    btnVolver = document.createElement('button');
    btnVolver.id = 'btnVolverGlobal';
    btnVolver.className = 'btn';
    btnVolver.style.marginBottom = '10px';
    btnVolver.onclick = () => {
      contenedorGlobal.style.display = 'none';
      tableAgrupada.style.display = 'table';
    };
    contenedorGlobal.insertBefore(btnVolver, contenedorGlobal.firstChild);
  }
  btnVolver.textContent = '🔙 Volver a Vista de Resumen';

  const tituloGlobal = contenedorGlobal.querySelector('h3');

  // Mostrar vista global y Ocultar agrupada
  contenedorGlobal.style.display = 'block';
  tableAgrupada.style.display = 'none';

  // Feedback de carga
  const tbody = document.getElementById("tbodyGlobal");
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;">⌛ Cargando datos detallados...</td></tr>';

  if (filtroId) {
    tituloGlobal.textContent = `📋 Listado de Pacientes - Dr. ${nombreVisual || ''} (ID: ${filtroId.substring(2)})`;
  } else {
    tituloGlobal.textContent = `📋 Listado Completo de Pacientes del Periodo`;
  }

  let pacientesFiltrados = [];

  // Filtrar informes basándose en la misma lógica de ID de Agrupación
  const informesAProcesar = informesReporteActual.filter(i => {
    if (!filtroId) return true;

    const encabezado = i.encabezado || {};
    const clave = encabezado.clave ? encabezado.clave.toString().trim() : "";
    const nombreRaw = i.medico || encabezado.medico || 'Sin nombre';
    let idItem;
    if (clave) {
      idItem = 'K:' + clave;
    } else {
      idItem = 'N:' + nombreRaw.trim().toLowerCase();
    }

    return idItem === filtroId;
  });

  // Obtener detalles completos si faltan las rows
  // (Es probable que 'obtenerTodosInformes' no traiga las rows para ser ligero)
  // Usamos Promise.all para cargar en paralelo
  const promesas = informesAProcesar.map(async (informe) => {
    let rows = informe.rows;
    // Si no hay rows o es un string (JSON no parseado) o array vacio pero contador > 0
    if (!rows || (Array.isArray(rows) && rows.length === 0 && parseInt(informe.total_pacientes) > 0)) {
      const detalle = await cargarInformeDesdeDB(informe.id);
      if (detalle) rows = detalle.rows;
    }
    return { ...informe, rows: rows || [] };
  });

  const informesCompletos = await Promise.all(promesas);

  // Re-poblar pacientesFiltrados con los datos completos
  informesCompletos.forEach(informe => {
    const medico = informe.encabezado?.medico || informe.medico || 'Sin nombre';
    const rowsPAC = informe.rows || [];
    const fecha = informe.fecha || '';

    rowsPAC.forEach(p => {
      pacientesFiltrados.push({
        ...p,
        fecha_informe: fecha,
        medico_informe: medico
      });
    });
  });

  tbody.innerHTML = '';

  if (informesCompletos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;">No hay registros para mostrar.</td></tr>';
  }

  // Calcular contadores para las tarjetas de resumen basándonos en los datos cargados
  let cTitular = 0, cBeneficiario = 0, cUniversitario = 0;
  let totalMostrado = pacientesFiltrados.length;

  pacientesFiltrados.forEach((p, index) => {
    // Contar tipos
    const tipo = (p.tipoAsegurado || '').toLowerCase();
    if (tipo.includes('titular')) cTitular++;
    else if (tipo.includes('beneficiario')) cBeneficiario++;
    else if (tipo.includes('universitario')) cUniversitario++;

    const tr = document.createElement('tr');
    tr.innerHTML = `
                <td><strong>${index + 1}</strong></td>
                <td>${p.fecha_informe || ''}</td> <!-- Usamos fecha del informe padre si no está en p -->
                <td>${p.medico_informe || ''}</td>
                <td>${p.nombre || ''}</td>
                <td>${p.matricula || ''}</td>
                <td>${p.edad || ''}</td>
                <td>${p.sexo || ''}</td>
                <td>${p.tipoAsegurado || ''}</td>
                <td>${p.patologia || ''}</td>
                <td>${p.diagnostico || ''}</td>
              `;
    tbody.appendChild(tr);
  });

  // Actualizar tarjetas
  document.getElementById("sumTotalPacientes").textContent = totalMostrado;
  document.getElementById("sumTitulares").textContent = cTitular;
  document.getElementById("sumBeneficiarios").textContent = cBeneficiario;
  document.getElementById("sumUniversitarios").textContent = cUniversitario;

  window.pacientesActualesEstadistica = pacientesFiltrados;
}

function generarEstadisticasGlobales() {
  const pacientes = window.pacientesActualesEstadistica || [];

  if (pacientes.length === 0) {
    // Fallback si se llama directo (no debería)
    let allPatients = [];
    informesReporteActual.forEach(informe => {
      allPatients = allPatients.concat(informe.rows || []);
    });
    if (allPatients.length === 0) {
      alert('No hay pacientes para generar estadísticas.');
      return;
    }
    generarEstadisticas(allPatients);
    mostrarVista('estadisticas');
    return;
  }

  generarEstadisticas(pacientes);
  mostrarVista('estadisticas');
  alert('📊 Mostrando Estadísticas de los pacientes listados en la tabla actual');
}

function cargarInformeId(id) {
  cargarInformeDesdeDB(id).then(informe => {
    if (!informe) {
      alert('No se pudo cargar el informe. Puede haber sido eliminado.');
      return;
    }

    informeActualId = informe.id;
    rows = informe.rows || [];

    const enc = informe.encabezado;
    // Setear valores
    document.getElementById('servicio').value = enc.servicio || '';
    document.getElementById('medico').value = enc.medico || '';
    document.getElementById('horas').value = enc.horas || '';

    // Setear fecha visualmente y en el input date real
    // Como 'dia' es input date, necesita formato YYYY-MM-DD. 
    // Buscamos la fecha en el metadato si es posible, o asumimos que 'id' es correcto.
    // La fecha viene en allInformes
    const meta = allInformes.find(i => i.id == id);
    if (meta) {
      document.getElementById('dia').value = meta.fecha;
      document.getElementById('fechaDia').value = meta.fecha;
    }

    document.getElementById('clave').value = enc.clave || '';
    document.getElementById('enfermera').value = enc.enfermera || '';

    renderTable();
    mostrarVista('diario');
    alert(`✅ Informe cargado correctamente.\nID: ${id}\nMédico: ${enc.medico}`);
  });
}

async function eliminarInforme(id) {
  if (!confirm('¿Está seguro de eliminar este informe permanentemente?')) return;

  const success = await eliminarInformeEnDB(id);
  if (success) {
    alert('Informe eliminado.');
    // Si el informe eliminado era el actual en pantalla, limpiar
    if (informeActualId == id) {
      rows = [];
      renderTable();
      informeActualId = null;
      document.getElementById('medico').value = '';
    }
    cargarInformes(); // Recargar lista
    // Si estamos en vista reportes, regenerar
    if (!document.getElementById('vistaReportes').classList.contains('hidden')) {
      // Pequeño hack: esperar a que cargue la lista y regenerar
      setTimeout(generarReporte, 500);
    }
  } else {
    alert('Error al eliminar informe.');
  }
}

async function exportarDatos() {
  const btn = document.getElementById("exportarDatosBtn");

  // Decidir si exportamos solo lo filtrado (si existe) o todo
  let listaBase = (informesReporteActual && informesReporteActual.length > 0) ? informesReporteActual : allInformes;

  if (!listaBase || listaBase.length === 0) {
    alert("⚠️ No hay datos para exportar.\n\nGenere un reporte primero o guarde informes.");
    return;
  }

  const originalText = btn.textContent;
  btn.textContent = "⏳ Preparando datos (Cargando detalles)...";
  btn.disabled = true;

  try {
    // Asegurar que tenemos los detalles (rows) de cada informe
    // Descargamos en paralelo los que falten pero MANTENIENDO la fecha del objeto padre
    const promesas = listaBase.map(async (informe) => {
      // Si ya tiene filas cargadas, lo usamos
      if (informe.rows && Array.isArray(informe.rows) && informe.rows.length > 0) {
        return informe;
      }
      // Si necesitamos cargar detalles
      if (parseInt(informe.total_pacientes) > 0) {
        const full = await cargarInformeDesdeDB(informe.id);
        if (full) {
          // IMPORTANTE: Retornamos el informe original con las rows nuevas 
          // para NO perder la fecha ni otros metadatos del padre.
          return { ...informe, rows: full.rows };
        }
      }
      return informe;
    });

    const informesCompletos = await Promise.all(promesas);

    // Crear el contenido CSV
    let csvContent = "\uFEFF"; // BOM para UTF-8

    // Encabezado principal
    csvContent += "SISTEMA DE INFORMES MÉDICOS - SSU UNSXX\n";
    csvContent += "REPORTE DE DATOS EXPORTADO\n";
    csvContent += `Fecha de Exportación: ${new Date().toLocaleDateString("es-BO")}\n`;
    csvContent += `Total de Informes: ${informesCompletos.length}\n\n`;

    // Encabezados de las columnas (SIN N°)
    csvContent += "FECHA,NOMBRE COMPLETO,MATRÍCULA,EDAD,SEXO,CONSULTA,TIPO ASEGURADO,N° PRES,LABORATORIO,R X,TRANSFERENCIAS,OTROS,PATOLOGÍA,DIAGNÓSTICO,SERVICIO,MÉDICO,HORAS CONSULTA\n";

    // Datos
    // Ordenar por fecha descendente
    informesCompletos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    let totalPacientes = 0;
    let stats = { titular: 0, beneficiario: 0, universitario: 0, particular: 0, masc: 0, fem: 0 };

    informesCompletos.forEach((informe) => {
      const pacientes = informe.rows || [];
      const enc = informe.encabezado || {};
      // Fallback para propiedades de encabezado
      const servicio = enc.servicio || informe.servicio || '';
      const medico = enc.medico || informe.medico || '';
      const horas = enc.horas || informe.horas || '';
      const fecha = informe.fecha || 'Sin Fecha'; // Protección extra

      if (pacientes.length === 0) {
        csvContent += `${fecha},SIN PACIENTES REGISTRADOS,,,,,,,,,,,,,${servicio},${medico},${horas}\n`;
      } else {
        pacientes.forEach((p) => {
          totalPacientes++;

          // Estadísticas rápidas
          const tipo = (p.tipoAsegurado || '').toLowerCase();
          if (tipo.includes('titular')) stats.titular++;
          else if (tipo.includes('beneficiario')) stats.beneficiario++;
          else if (tipo.includes('universitario')) stats.universitario++;
          else if (tipo.includes('particular')) stats.particular++;

          if (p.sexo === 'M') stats.masc++;
          else if (p.sexo === 'F') stats.fem++;

          // CSV Row
          const clean = (txt) => `"${(txt || '').replace(/"/g, '""')}"`;

          // SIN EL INDICE (N°)
          csvContent += `${fecha},${clean(p.nombre)},${clean(p.matricula)},${p.edad || ''},${p.sexo || ''},${p.consulta || ''},${p.tipoAsegurado || ''},${p.prescripciones || ''},${p.laboratorio || ''},${p.rayosx ? 'Sí' : 'No'},${p.transferencias || ''},${p.otros ? 'Sí' : 'No'},${clean(p.patologia)},${clean(p.diagnostico)},${clean(servicio)},${clean(medico)},${clean(horas)}\n`;
        });
      }
    });

    // Resumen final en CSV
    csvContent += `\n\nRESUMEN GENERAL\n`;
    csvContent += `Total Pacientes,${totalPacientes}\n`;
    csvContent += `Titulares,${stats.titular}\n`;
    csvContent += `Beneficiarios,${stats.beneficiario}\n`;
    csvContent += `Universitarios,${stats.universitario}\n`;

    // Descargar
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const filename = `Reporte_Medico_${new Date().toISOString().split("T")[0]}.csv`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert(`✅ Exportación completada.\nSe ha generado el archivo: ${filename}`);

  } catch (error) {
    console.error(error);
    alert("❌ Ocurrió un error al exportar los datos:\n" + error.message);
  } finally {
    btn.textContent = originalText;
    btn.disabled = false;
  }
}

async function cargarInformeFecha(fecha) {
  // Cargar desde base de datos
  const informe = await cargarInformeDesdeDB(fecha);

  if (!informe) {
    alert("⚠️ Informe no encontrado en la base de datos");
    return;
  }

  rows = informe.rows || [];

  // Cargar encabezado
  document.getElementById("servicio").value =
    informe.encabezado?.servicio || "";
  document.getElementById("medico").value =
    informe.encabezado?.medico || "";
  document.getElementById("horas").value =
    informe.encabezado?.horas || "";
  document.getElementById("dia").value = fecha;
  document.getElementById("clave").value =
    informe.encabezado?.clave || "";
  document.getElementById("enfermera").value =
    informe.encabezado?.enfermera || "";

  // Cargar Checkboxes
  if (document.getElementById("asegurados"))
    document.getElementById("asegurados").checked = !!informe.encabezado?.asegurados;
  if (document.getElementById("titular"))
    document.getElementById("titular").checked = !!informe.encabezado?.titular;
  if (document.getElementById("suplente"))
    document.getElementById("suplente").checked = !!informe.encabezado?.suplente;

  renderTable();
  mostrarVista("diario");
  alert(`✅ Informe del ${fecha} cargado desde BASE DE DATOS`);
}

async function eliminarInforme(fecha) {
  if (
    !confirm(
      `¿Está seguro de eliminar el informe del ${fecha} de la BASE DE DATOS?`
    )
  )
    return;

  // Eliminar de la base de datos
  const eliminado = await eliminarInformeEnDB(fecha);

  if (eliminado) {
    delete allInformes[fecha];
    alert(`✅ Informe del ${fecha} eliminado de la BASE DE DATOS`);
    generarReporte();
  } else {
    alert("❌ Error al eliminar el informe de la base de datos");
  }
}

// ========== NAVEGACIÓN Y EVENTOS ROBUSTOS ==========
const safeAddListener = (id, event, fn) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener(event, fn);
  else console.warn(`Elemento no encontrado: ${id}`);
};

// Registro de todos los botones del Header y Vistas
safeAddListener("addRowBtn", "click", () => { rows.push(sampleRow()); renderTable(); });
safeAddListener("removeLastRowBtn", "click", () => eliminarUltimaFila());
safeAddListener("clearBtn", "click", () => {
  if (confirm("¿Borrar todos los datos de la tabla actual?")) {
    rows = []; renderTable(); informeActualId = null;
  }
});

safeAddListener("showStatsBtn", "click", () => {
  if (rows.length === 0) return alert("⚠️ No hay datos para estadísticas");
  generarEstadisticas();
  mostrarVista("estadisticas");
});

safeAddListener("verReportesBtn", "click", () => mostrarVista("reportes"));
safeAddListener("homeBtn", "click", () => mostrarVista("diario"));
safeAddListener("backToDiarioBtn", "click", () => mostrarVista("diario"));
safeAddListener("backFromReportesBtn", "click", () => mostrarVista("diario"));

// Eventos de la vista de Reportes (Historial)
safeAddListener("tipoReporte", "change", (e) => {
  const tipo = e.target.value;
  const dia = document.getElementById("filtroDia");
  const mes = document.getElementById("filtroMes");
  const anio = document.getElementById("filtroAnio");
  if (dia) dia.style.display = (tipo === "dia" ? "block" : "none");
  if (mes) mes.classList.toggle("hidden", tipo !== "mes");
  if (anio) anio.classList.toggle("hidden", tipo !== "anio");
});

safeAddListener("generarReporteBtn", "click", generarReporte);
safeAddListener("imprimirReporteBtn", "click", () => window.print());
safeAddListener("exportarDatosBtn", "click", exportarDatos);

// Detector de cambio de fecha en Diario
const inputDia = document.getElementById("dia");
if (inputDia) {
  inputDia.addEventListener("change", (e) => {
    const fecha = e.target.value;
    const existentes = allInformes.filter(i => i.fecha === fecha);
    if (existentes.length > 0) {
      const meds = existentes.map(i => i.medico || 'Sin nombre').join(', ');
      if (confirm(`⚠️ Ya existen informes para esta fecha (${meds}). ¿Ir al historial para verlos?`)) {
        mostrarVista('reportes');
        const tipoRep = document.getElementById('tipoReporte');
        const fDia = document.getElementById('fechaDia');
        if (tipoRep) tipoRep.value = 'dia';
        if (fDia) fDia.value = fecha;
        setTimeout(generarReporte, 100);
      }
    }
  });
}

safeAddListener("guardarDiaBtn", "click", async () => {
  const fecha = document.getElementById("dia").value;
  if (!fecha) return alert("⚠️ Seleccione una fecha");
  const datos = obtenerFilasNoVacias();
  if (datos.length === 0) return alert("⚠️ No hay datos para guardar");

  const enc = {
    servicio: document.getElementById("servicio").value,
    medico: document.getElementById("medico").value,
    horas: document.getElementById("horas").value,
    clave: document.getElementById("clave").value,
    enfermera: document.getElementById("enfermera").value,
    asegurados: document.getElementById("asegurados").checked ? 1 : 0,
    titular: document.getElementById("titular").checked ? 1 : 0,
    suplente: document.getElementById("suplente").checked ? 1 : 0
  };

  // Verificación flexible: permitimos cualquier host (IP, nombre de PC, desktop.local)
  // Solo si es modo archivo (sin servidor) forzamos la descarga manual
  if (esModoArchivo()) {
    if (confirm("⚠️ Modo Archivo detectado (Sin servidor PHP). ¿Descargar respaldo JSON?")) {
      descargarRespaldoJSON({ fecha, encabezado: enc, rows: datos });
    }
    return;
  }

  const ok = await guardarInformeEnDB(fecha, enc, datos);
  if (ok) allInformes[fecha] = { encabezado: enc, rows: [...datos] };
});

function mostrarVista(vista) {
  const vDiario = document.getElementById("vistaDiario");
  const vStats = document.getElementById("vistaEstadisticas");
  const vReportes = document.getElementById("vistaReportes");

  if (vDiario) vDiario.classList.toggle("hidden", vista !== "diario");
  if (vStats) vStats.classList.toggle("hidden", vista !== "estadisticas");
  if (vReportes) vReportes.classList.toggle("hidden", vista !== "reportes");

  // Si entramos a reportes y no hay datos, intentamos cargar
  if (vista === 'reportes' && allInformes.length === 0) {
    cargarInformes();
  }
}

// ========== INICIALIZACIÓN ==========
try {
  cargarInformes();
  setFechaActual();

  const hoy = new Date();
  const mes = hoy.getMonth() + 1;
  const anio = hoy.getFullYear();

  const mesEl = document.getElementById("mes");
  const anioM = document.getElementById("anioMes");
  const anioS = document.getElementById("anioSelect");
  if (mesEl) mesEl.value = mes;
  if (anioM) anioM.value = anio;
  if (anioS) anioS.value = anio;

  renderTable();
  mostrarVista("diario");
  console.log("✅ Sistema inicializado correctamente");
} catch (err) {
  console.error("Error en inicialización:", err);
}