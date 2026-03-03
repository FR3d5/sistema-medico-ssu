// JavaScript para el sistema de Recetas Médicas

// Configuración
const CONFIG = {
  API_URL: 'php/api-recetas.php',
  INTERVALO_ACTUALIZACION: 3000, // 3 segundos
  MEDICO_DEFAULT: '',
  REGISTRO_DEFAULT: ''
};

// Estado de la aplicación
let recetas = [];
let ultimoNroReceta = 0;
let intervalActualizacion = null;
let recetasLeidas = new Set(JSON.parse(localStorage.getItem('recetas_leidas') || '[]'));
let idsRecetasPrevias = new Set();
let esPrimeraCarga = true;

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
  inicializarFecha();
  cargarConfiguracionMedico();
  actualizarListaRecetas();
  iniciarActualizacionAutomatica();
  configurarBuscador();
  generarNuevoNumeroReceta();
});

// Inicializar fecha actual y reloj en vivo
function inicializarFecha() {
  const actualizarReloj = () => {
    const ahora = new Date();
    const opciones = { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    };
    const fechaElemento = document.getElementById('fechaEmision');
    if (fechaElemento) {
      fechaElemento.textContent = ahora.toLocaleDateString('es-BO', opciones);
    }
  };

  actualizarReloj();
  // Actualizar el reloj cada minuto
  setInterval(actualizarReloj, 60000);

  // La fecha de consulta sí se deja fija al día de hoy inicialmente
  const inputConsulta = document.getElementById('fechaConsulta');
  if (inputConsulta && !inputConsulta.value) {
    inputConsulta.valueAsDate = new Date();
  }
}

// Cargar configuración del médico desde localStorage
function cargarConfiguracionMedico() {
  const medicoGuardado = localStorage.getItem('medico_nombre');
  const registroGuardado = localStorage.getItem('medico_registro');
  
  if (medicoGuardado) {
    document.getElementById('medicoNombre').value = medicoGuardado;
    document.getElementById('firmaDoctor').textContent = medicoGuardado;
  }
  
  if (registroGuardado) {
    document.getElementById('firmaRegistro').textContent = 'R - ' + registroGuardado;
  }
  
  // Actualizar firma cuando cambia el médico
  document.getElementById('medicoNombre').addEventListener('change', function() {
    document.getElementById('firmaDoctor').textContent = this.value;
    localStorage.setItem('medico_nombre', this.value);
  });
}

// Generar nuevo número de receta
function generarNuevoNumeroReceta() {
  fetch(CONFIG.API_URL + '?action=ultimo_numero')
    .then(response => response.json())
    .then(data => {
      if (data.success) {
        ultimoNroReceta = data.numero + 1;
      }
      document.getElementById('nroReceta').textContent = ultimoNroReceta;
    })
    .catch(error => {
      console.error('Error al obtener número de receta:', error);
      document.getElementById('nroReceta').textContent = ultimoNroReceta;
    });
}

// Agregar fila de medicamento
function agregarMedicamento() {
  const tbody = document.getElementById('bodyMedicamentos');
  const numFila = tbody.children.length + 1;
  
  const nuevaFila = document.createElement('tr');
  nuevaFila.innerHTML = `
    <td>${numFila}</td>
    <td><input type="text" class="table-input med-nombre" placeholder="Nombre del medicamento" /></td>
    <td><input type="number" class="table-input med-cant" value="1" min="1" /></td>
    <td><input type="text" class="table-input med-indicacion" placeholder="Indicaciones de uso" /></td>
    <td>
      <select class="table-input med-via">
        <option value="ORAL">ORAL</option>
        <option value="INTRAMUSCULAR">INTRAMUSCULAR</option>
        <option value="INTRAVENOSA">INTRAVENOSA</option>
        <option value="TOPICA">TÓPICA</option>
        <option value="SUBCUTANEA">SUBCUTÁNEA</option>
        <option value="SUBLINGUAL">SUBLINGUAL</option>
        <option value="INHALATORIA">INHALATORIA</option>
        <option value="RECTAL">RECTAL</option>
        <option value="OFTALMICA">OFTÁLMICA</option>
        <option value="OTICA">ÓTICA</option>
      </select>
    </td>
    <td>
      <button class="btn danger btn-remove-med" onclick="eliminarMedicamento(this)">×</button>
    </td>
  `;
  
  tbody.appendChild(nuevaFila);
}

// Eliminar fila de medicamento
function eliminarMedicamento(btn) {
  const tbody = document.getElementById('bodyMedicamentos');
  if (tbody.children.length > 1) {
    btn.closest('tr').remove();
    renumerarFilas();
  } else {
    alert('Debe haber al menos un medicamento en la receta.');
  }
}

// Renumerar filas después de eliminar
function renumerarFilas() {
  const filas = document.querySelectorAll('#bodyMedicamentos tr');
  filas.forEach((fila, index) => {
    fila.querySelector('td:first-child').textContent = index + 1;
  });
}

// Obtener datos de medicamentos
function obtenerMedicamentos() {
  const filas = document.querySelectorAll('#bodyMedicamentos tr');
  const medicamentos = [];
  
  filas.forEach(fila => {
    const nombre = fila.querySelector('.med-nombre').value.trim();
    const cantidad = fila.querySelector('.med-cant').value;
    const indicacion = fila.querySelector('.med-indicacion').value.trim();
    const via = fila.querySelector('.med-via').value;
    
    if (nombre) {
      medicamentos.push({
        nombre,
        cantidad: parseInt(cantidad) || 1,
        indicacion,
        via
      });
    }
  });
  
  return medicamentos;
}

// Guardar receta
function guardarReceta() {
  const medicamentos = obtenerMedicamentos();
  
  if (medicamentos.length === 0) {
    alert('Debe agregar al menos un medicamento.');
    return;
  }
  
  const nombrePaciente = document.getElementById('nombrePaciente').value.trim();
  if (!nombrePaciente) {
    alert('Debe ingresar el nombre del paciente.');
    document.getElementById('nombrePaciente').focus();
    return;
  }
  
  const receta = {
    numero: parseInt(document.getElementById('nroReceta').textContent),
    fecha_emision: new Date().toISOString(),
    fecha_consulta: document.getElementById('fechaConsulta').value,
    paciente: nombrePaciente,
    interno: document.getElementById('interno').value.trim(),
    matricula: document.getElementById('matricula').value.trim(),
    tipo_paciente: document.getElementById('tipoPaciente').value,
    procedimiento: document.getElementById('procedimiento').value,
    medico: document.getElementById('medicoNombre').value.trim(),
    medicamentos: medicamentos
  };
  
  // Enviar al servidor
  fetch(CONFIG.API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ action: 'guardar', receta: receta })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      mostrarMensaje('Receta guardada correctamente', 'success');
      limpiarFormulario();
      actualizarListaRecetas();
      generarNuevoNumeroReceta();
    } else {
      throw new Error(data.message || 'Error al guardar');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    // Guardar localmente si falla el servidor
    guardarRecetaLocal(receta);
  });
}

// Guardar receta localmente (respaldo)
function guardarRecetaLocal(receta) {
  let recetasLocales = JSON.parse(localStorage.getItem('recetas_pendientes') || '[]');
  recetasLocales.push(receta);
  localStorage.setItem('recetas_pendientes', JSON.stringify(recetasLocales));
  
  mostrarMensaje('Receta guardada localmente (sin conexión)', 'warning');
  limpiarFormulario();
  generarNuevoNumeroReceta();
}

// Limpiar formulario
function limpiarFormulario() {
  document.getElementById('nombrePaciente').value = '';
  document.getElementById('interno').value = '';
  document.getElementById('matricula').value = '';
  document.getElementById('tipoPaciente').value = 'AFILIADO';
  document.getElementById('procedimiento').value = 'CONSULTA EXTERNA';
  
  // Limpiar tabla de medicamentos (dejar una fila vacía)
  const tbody = document.getElementById('bodyMedicamentos');
  tbody.innerHTML = `
    <tr>
      <td>1</td>
      <td><input type="text" class="table-input med-nombre" placeholder="Nombre del medicamento" /></td>
      <td><input type="number" class="table-input med-cant" value="1" min="1" /></td>
      <td><input type="text" class="table-input med-indicacion" placeholder="Indicaciones de uso" /></td>
      <td>
        <select class="table-input med-via">
          <option value="ORAL">ORAL</option>
          <option value="INTRAMUSCULAR">INTRAMUSCULAR</option>
          <option value="INTRAVENOSA">INTRAVENOSA</option>
          <option value="TOPICA">TÓPICA</option>
          <option value="SUBCUTANEA">SUBCUTÁNEA</option>
          <option value="SUBLINGUAL">SUBLINGUAL</option>
          <option value="INHALATORIA">INHALATORIA</option>
          <option value="RECTAL">RECTAL</option>
          <option value="OFTALMICA">OFTÁLMICA</option>
          <option value="OTICA">ÓTICA</option>
        </select>
      </td>
      <td>
        <button class="btn danger btn-remove-med" onclick="eliminarMedicamento(this)">×</button>
      </td>
    </tr>
  `;
  
  // Actualizar fecha y número
  inicializarFecha();
  generarNuevoNumeroReceta();
  
  document.getElementById('nombrePaciente').focus();
}

// Imprimir receta sincronizando valores del DOM
function imprimirReceta() {
  // Sincronizar Inputs de texto
  document.querySelectorAll('.hoja input').forEach(el => {
    el.setAttribute('value', el.value);
  });
  
  // Sincronizar Selects
  document.querySelectorAll('.hoja select').forEach(el => {
    Array.from(el.options).forEach(opt => {
      if (opt.selected) opt.setAttribute('selected', 'selected');
      else opt.removeAttribute('selected');
    });
  });

  window.print();
}

// Actualizar lista de recetas
function actualizarListaRecetas() {
  const tbody = document.getElementById('bodyRecetas');
  tbody.classList.add('actualizando');
  
  fetch(CONFIG.API_URL + '?action=listar')
    .then(response => response.json())
    .then(data => {
      tbody.classList.remove('actualizando');
      
      if (data.success && data.recetas) {
        recetas = data.recetas;
        
        // Lógica de notificación de nuevas recetas
        const idsActuales = new Set(recetas.map(r => String(r.id || r.numero)));
        let hayNuevas = false;

        if (!esPrimeraCarga) {
          for (let id of idsActuales) {
            // Si es un ID nuevo en esta sesión y no ha sido leído antes
            if (!idsRecetasPrevias.has(id) && !recetasLeidas.has(id)) {
              hayNuevas = true;
              break;
            }
          }
        }

        if (hayNuevas) {
          playNotificationSound();
          mostrarMensaje('¡Nueva receta recibida!', 'info');
        }

        idsRecetasPrevias = idsActuales;
        esPrimeraCarga = false;

        renderizarListaRecetas(recetas);
      } else {
        // Intentar cargar recetas locales
        cargarRecetasLocales();
      }
      
      actualizarInfoLista();
    })
    .catch(error => {
      console.error('Error al cargar recetas:', error);
      tbody.classList.remove('actualizando');
      cargarRecetasLocales();
    });
}

// Cargar recetas guardadas localmente
function cargarRecetasLocales() {
  const recetasLocales = JSON.parse(localStorage.getItem('recetas_pendientes') || '[]');
  if (recetasLocales.length > 0) {
    recetas = recetasLocales;
    renderizarListaRecetas(recetas);
  } else {
    document.getElementById('bodyRecetas').innerHTML = 
      '<tr><td colspan="8" class="no-data">No hay recetas registradas</td></tr>';
  }
}

// Renderizar lista de recetas
function renderizarListaRecetas(listaRecetas) {
  const tbody = document.getElementById('bodyRecetas');
  const busqueda = document.getElementById('buscarReceta').value.toLowerCase();
  
  // Filtrar por búsqueda
  let recetasFiltradas = listaRecetas;
  if (busqueda) {
    recetasFiltradas = listaRecetas.filter(r => 
      r.paciente.toLowerCase().includes(busqueda) ||
      r.matricula.toLowerCase().includes(busqueda) ||
      r.medico.toLowerCase().includes(busqueda)
    );
  }
  
  // Ordenar por fecha más reciente
  recetasFiltradas.sort((a, b) => new Date(b.fecha_emision) - new Date(a.fecha_emision));
  
  if (recetasFiltradas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="no-data">No se encontraron recetas</td></tr>';
    return;
  }
  
  tbody.innerHTML = recetasFiltradas.map(receta => {
    const fecha = new Date(receta.fecha_emision);
    const fechaFormato = fecha.toLocaleDateString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const badgeClass = getBadgeClass(receta.tipo_paciente);
    const medicamentosTexto = receta.medicamentos && receta.medicamentos.length 
      ? receta.medicamentos.map(m => m.nombre).join(', ')
      : '-';
    
    const id = String(receta.id || receta.numero);
    const esNueva = !recetasLeidas.has(id);
    const claseNueva = esNueva ? 'nueva-receta' : '';

    return `
      <tr class="${claseNueva}">
        <td>${receta.numero}</td>
        <td>${fechaFormato}</td>
        <td>${receta.paciente}</td>
        <td>${receta.matricula || '-'}</td>
        <td><span class="badge ${badgeClass}">${receta.tipo_paciente}</span></td>
        <td>${receta.medico || '-'}</td>
        <td title="${medicamentosTexto}">${truncarTexto(medicamentosTexto, 30)}</td>
        <td class="acciones-receta">
          <button class="btn" onclick="verReceta(${receta.id || receta.numero})" title="Ver">👁️</button>
          <button class="btn danger" onclick="eliminarReceta(${receta.id || receta.numero})" title="Eliminar">🗑️</button>
        </td>
      </tr>
    `;
  }).join('');
}

// Obtener clase de badge según tipo de paciente
function getBadgeClass(tipo) {
  switch(tipo) {
    case 'AFILIADO': return 'badge-afiliado';
    case 'AFILIADO INTER': return 'badge-inter';
    case 'DEPENDIENTE': return 'badge-dependiente';
    case 'TITULAR': return 'badge-titular';
    default: return 'badge-afiliado';
  }
}

// Truncar texto largo
function truncarTexto(texto, maxLength) {
  if (texto.length > maxLength) {
    return texto.substring(0, maxLength) + '...';
  }
  return texto;
}

// Actualizar información de la lista
function actualizarInfoLista() {
  const ahora = new Date();
  document.getElementById('ultimaActualizacion').textContent = 
    'Última actualización: ' + ahora.toLocaleTimeString('es-BO');
  document.getElementById('totalRecetas').textContent = 
    'Total: ' + recetas.length + ' recetas';
}

// Configurar buscador
function configurarBuscador() {
  document.getElementById('buscarReceta').addEventListener('input', function() {
    renderizarListaRecetas(recetas);
  });
}

// Iniciar actualización automática (Lista + Número de Receta)
function iniciarActualizacionAutomatica() {
  intervalActualizacion = setInterval(() => {
    actualizarListaRecetas();
    generarNuevoNumeroReceta(); // Actualizar también el número por si otro médico guardó una
  }, CONFIG.INTERVALO_ACTUALIZACION);
}

// Ver receta
function verReceta(id) {
  const receta = recetas.find(r => (r.id || r.numero) == id);
  if (receta) {
    // Marcar como leída
    const strId = String(receta.id || receta.numero);
    if (!recetasLeidas.has(strId)) {
      recetasLeidas.add(strId);
      localStorage.setItem('recetas_leidas', JSON.stringify([...recetasLeidas]));
      // Actualizar vista para quitar el parpadeo
      renderizarListaRecetas(recetas); 
    }

    // Cargar datos en el formulario
    document.getElementById('nroReceta').textContent = receta.numero;
    document.getElementById('nombrePaciente').value = receta.paciente;
    document.getElementById('interno').value = receta.interno || '';
    document.getElementById('matricula').value = receta.matricula || '';
    document.getElementById('tipoPaciente').value = receta.tipo_paciente;
    document.getElementById('procedimiento').value = receta.procedimiento;
    document.getElementById('medicoNombre').value = receta.medico || '';
    document.getElementById('fechaConsulta').value = receta.fecha_consulta;
    
    // Cargar medicamentos
    if (receta.medicamentos && receta.medicamentos.length > 0) {
      cargarMedicamentosEnTabla(receta.medicamentos);
    }
    
    // Scroll al formulario
    document.querySelector('.receta-form').scrollIntoView({ behavior: 'smooth' });
  }
}

// Cargar medicamentos en la tabla
function cargarMedicamentosEnTabla(medicamentos) {
  const tbody = document.getElementById('bodyMedicamentos');
  tbody.innerHTML = medicamentos.map((med, index) => `
    <tr>
      <td>${index + 1}</td>
      <td><input type="text" class="table-input med-nombre" value="${med.nombre}" /></td>
      <td><input type="number" class="table-input med-cant" value="${med.cantidad}" min="1" /></td>
      <td><input type="text" class="table-input med-indicacion" value="${med.indicacion || ''}" /></td>
      <td>
        <select class="table-input med-via">
          <option value="ORAL" ${med.via === 'ORAL' ? 'selected' : ''}>ORAL</option>
          <option value="INTRAMUSCULAR" ${med.via === 'INTRAMUSCULAR' ? 'selected' : ''}>INTRAMUSCULAR</option>
          <option value="INTRAVENOSA" ${med.via === 'INTRAVENOSA' ? 'selected' : ''}>INTRAVENOSA</option>
          <option value="TOPICA" ${med.via === 'TOPICA' ? 'selected' : ''}>TÓPICA</option>
          <option value="SUBCUTANEA" ${med.via === 'SUBCUTANEA' ? 'selected' : ''}>SUBCUTÁNEA</option>
          <option value="SUBLINGUAL" ${med.via === 'SUBLINGUAL' ? 'selected' : ''}>SUBLINGUAL</option>
          <option value="INHALATORIA" ${med.via === 'INHALATORIA' ? 'selected' : ''}>INHALATORIA</option>
          <option value="RECTAL" ${med.via === 'RECTAL' ? 'selected' : ''}>RECTAL</option>
          <option value="OFTALMICA" ${med.via === 'OFTALMICA' ? 'selected' : ''}>OFTÁLMICA</option>
          <option value="OTICA" ${med.via === 'OTICA' ? 'selected' : ''}>ÓTICA</option>
        </select>
      </td>
      <td>
        <button class="btn danger btn-remove-med" onclick="eliminarMedicamento(this)">×</button>
      </td>
    </tr>
  `).join('');
}

// Eliminar receta
function eliminarReceta(id) {
  if (!confirm('¿Está seguro de eliminar esta receta?')) {
    return;
  }
  
  fetch(CONFIG.API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ action: 'eliminar', id: id })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      mostrarMensaje('Receta eliminada', 'success');
      actualizarListaRecetas();
    } else {
      throw new Error(data.message || 'Error al eliminar');
    }
  })
  .catch(error => {
    console.error('Error:', error);
    // Eliminar de localStorage si está ahí
    let recetasLocales = JSON.parse(localStorage.getItem('recetas_pendientes') || '[]');
    recetasLocales = recetasLocales.filter(r => r.numero != id);
    localStorage.setItem('recetas_pendientes', JSON.stringify(recetasLocales));
    actualizarListaRecetas();
  });
}

// Mostrar mensaje
function mostrarMensaje(texto, tipo) {
  // Crear elemento de mensaje
  const mensaje = document.createElement('div');
  mensaje.className = `alert alert-${tipo === 'success' ? 'success' : tipo === 'warning' ? 'warning' : 'info'}`;
  mensaje.textContent = texto;
  mensaje.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(mensaje);
  
  // Remover después de 3 segundos
  setTimeout(() => {
    mensaje.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => mensaje.remove(), 300);
  }, 3000);
}

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Reproducir sonido de notificación
function playNotificationSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    const ctx = new AudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sine'; // Tono simple
    oscillator.frequency.setValueAtTime(500, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.error("Error al reproducir sonido", e);
  }
}
