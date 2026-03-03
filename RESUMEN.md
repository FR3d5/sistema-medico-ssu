# 📦 RESUMEN DE ARCHIVOS PARA BASE DE DATOS XAMPP

## ✅ Archivos Creados

### 1. 🗄️ Base de Datos SQL

**Archivo:** `database/informes_medicos.sql`

**Contenido:**

- ✅ Creación de base de datos `informes_medicos`
- ✅ Tabla `informes` (encabezados de informes diarios)
- ✅ Tabla `pacientes` (datos de pacientes atendidos)
- ✅ Tabla `patologias_catalogo` (catálogo de patologías)
- ✅ Tabla `usuarios` (sistema de autenticación)
- ✅ Vistas SQL para reportes
- ✅ Procedimientos almacenados para consultas optimizadas
- ✅ Datos de ejemplo (comentados)

**Características:**

- Codificación UTF-8 para caracteres especiales
- Índices optimizados para búsquedas rápidas
- Relaciones con integridad referencial (CASCADE)
- 13 patologías predefinidas

---

### 2. ⚙️ Configuración PHP

**Archivo:** `php/config.php`

**Contenido:**

- Configuración de conexión a MySQL
- Clase Database con patrón Singleton
- Funciones auxiliares (sanitización, validación, JSON)
- Manejo de errores y excepciones
- Headers CORS configurados

**Configuración por defecto:**

```php
DB_HOST: localhost
DB_PORT: 3306
DB_NAME: informes_medicos
DB_USER: root
DB_PASS: (vacío)
```

---

### 3. 🔌 API REST

**Archivo:** `php/api.php`

**Endpoints disponibles:**

| Método | Endpoint                                                     | Descripción                        |
| ------ | ------------------------------------------------------------ | ---------------------------------- |
| POST   | `?action=guardarInforme`                                     | Guardar/actualizar informe del día |
| GET    | `?action=obtenerInforme&fecha=YYYY-MM-DD`                    | Obtener informe específico         |
| GET    | `?action=obtenerTodosInformes`                               | Listar todos los informes          |
| GET    | `?action=obtenerInformesPorRango&fecha_inicio=X&fecha_fin=Y` | Informes por rango                 |
| DELETE | `?action=eliminarInforme`                                    | Eliminar informe                   |
| GET    | `?action=estadisticas&tipo=general`                          | Estadísticas generales             |
| GET    | `?action=exportar`                                           | Exportar todos los datos           |

**Características:**

- Validación de datos de entrada
- Transacciones para integridad
- Manejo de errores con códigos HTTP
- Respuestas en formato JSON
- Modo debug configurable

---

### 4. 📖 Manual de Instalación

**Archivo:** `INSTRUCCIONES.md`

**Contenido completo:**

- ✅ Requisitos previos
- ✅ Instalación paso a paso de XAMPP
- ✅ Importación de la base de datos
- ✅ Configuración del sistema
- ✅ Estructura de archivos
- ✅ Verificación de instalación
- ✅ Solución de problemas comunes
- ✅ Documentación de la API
- ✅ Configuración de acceso remoto
- ✅ Recomendaciones de seguridad

---

### 5. 🧪 Script de Prueba

**Archivo:** `php/test-conexion.php`

**Funcionalidades:**

- ✅ Verifica conexión a MySQL
- ✅ Lista todas las tablas creadas
- ✅ Cuenta registros en cada tabla
- ✅ Muestra vistas y procedimientos
- ✅ Información del servidor
- ✅ Prueba de permisos de escritura
- ✅ Interfaz visual amigable
- ✅ Diagnóstico de errores

---

## 🚀 PASOS RÁPIDOS DE INSTALACIÓN

### 1️⃣ Iniciar XAMPP

```
✅ Abrir Panel de Control XAMPP
✅ Iniciar Apache
✅ Iniciar MySQL
```

### 2️⃣ Crear Base de Datos

```
✅ Ir a http://localhost/phpmyadmin
✅ Importar: database/informes_medicos.sql
✅ Verificar que se crearon 4 tablas
```

### 3️⃣ Configurar Proyecto

```
✅ Mover carpeta a: C:\xampp\htdocs\sistema-medico\
✅ Verificar archivo: php/config.php
✅ Ajustar credenciales si es necesario
```

### 4️⃣ Probar Conexión

```
✅ Abrir: http://localhost/sistema-medico/php/test-conexion.php
✅ Verificar que todas las pruebas pasen ✅
✅ Si hay errores, leer INSTRUCCIONES.md
```

### 5️⃣ Usar el Sistema

```
✅ Abrir: http://localhost/sistema-medico/SSU-UNSXX INFORME MEDICO-V2.html
✅ (Nota: El HTML necesita ser modificado para conectar con la API)
```

---

## 📋 ESTRUCTURA DE LA BASE DE DATOS

### Tabla: `informes`

```sql
Campos principales:
- id (PRIMARY KEY)
- fecha (DATE, UNIQUE)
- servicio
- medico
- horas_consulta
- clave
- enfermera
```

### Tabla: `pacientes`

```sql
Campos principales:
- id (PRIMARY KEY)
- informe_id (FOREIGN KEY → informes.id)
- numero_orden
- nombre_completo
- matricula
- edad
- sexo (ENUM: M, F)
- consulta (ENUM: P, S)
- tipo_asegurado (ENUM: Titular, Beneficiario, Universitario, Particular)
- num_prescripciones
- laboratorio, rayos_x, transferencias, otros
- patologia
- diagnostico
```

### Relación entre tablas:

```
informes (1) ──── (N) pacientes
    ↓
Un informe puede tener múltiples pacientes
Al eliminar un informe, se eliminan sus pacientes (CASCADE)
```

---

## 🔧 PRÓXIMOS PASOS

### Para Completar la Integración:

**1. Modificar el archivo HTML existente:**

- Reemplazar `localStorage` por llamadas a la API
- Ver ejemplo en la sección de código JavaScript

**2. Funciones a modificar:**

- `guardarInformes()` → llamar a API
- `cargarInformes()` → llamar a API
- `eliminarInforme()` → llamar a API

**3. Archivo Sugerido:**
Crear `js/database.js` con las funciones de conexión a la API

---

## 📞 SOLUCIÓN DE PROBLEMAS RÁPIDA

| Problema                   | Solución                                   |
| -------------------------- | ------------------------------------------ |
| ❌ Error de conexión       | Verificar que MySQL esté iniciado en XAMPP |
| ❌ Base de datos no existe | Importar el archivo SQL en phpMyAdmin      |
| ❌ Error 404               | Verificar que el proyecto esté en `htdocs` |
| ❌ Access denied           | Revisar credenciales en `config.php`       |
| ❌ No guarda datos         | Verificar permisos de escritura en MySQL   |

---

## 📊 EJEMPLO DE USO DE LA API

### JavaScript - Guardar Informe

```javascript
const API_URL = "http://localhost/sistema-medico/php/api.php";

async function guardarInformeEnDB() {
  const fecha = document.getElementById("dia").value;
  const encabezado = {
    servicio: document.getElementById("servicio").value,
    medico: document.getElementById("medico").value,
    horas: document.getElementById("horas").value,
    clave: document.getElementById("clave").value,
    enfermera: document.getElementById("enfermera").value,
  };

  const data = {
    fecha: fecha,
    encabezado: encabezado,
    rows: rows, // Array de pacientes
  };

  try {
    const response = await fetch(`${API_URL}?action=guardarInforme`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      alert("✅ Informe guardado en la base de datos!");
    } else {
      alert("❌ Error: " + result.error);
    }
  } catch (error) {
    alert("❌ Error de conexión: " + error.message);
  }
}
```

### JavaScript - Cargar Informe

```javascript
async function cargarInformeDesdeDB(fecha) {
  try {
    const response = await fetch(
      `${API_URL}?action=obtenerInforme&fecha=${fecha}`
    );
    const result = await response.json();

    if (result.success) {
      // Cargar encabezado
      document.getElementById("servicio").value = result.encabezado.servicio;
      document.getElementById("medico").value = result.encabezado.medico;
      // ... resto de campos

      // Cargar pacientes
      rows = result.rows;
      renderTable();
    }
  } catch (error) {
    console.error("Error cargando informe:", error);
  }
}
```

---

## ✅ CHECKLIST DE INSTALACIÓN

- [ ] XAMPP instalado y ejecutándose
- [ ] MySQL iniciado (puerto 3306)
- [ ] Apache iniciado (puerto 80)
- [ ] Base de datos `informes_medicos` creada
- [ ] Tablas creadas correctamente (4 tablas)
- [ ] Archivo `config.php` configurado
- [ ] Prueba de conexión exitosa
- [ ] API respondiendo correctamente
- [ ] Sistema accesible desde navegador

---

## 📝 NOTAS IMPORTANTES

1. **Seguridad:** Por defecto XAMPP no tiene contraseña en root. Para producción, crear usuario específico.

2. **Permisos:** Si usas el sistema desde otra computadora, configura el firewall.

3. **Backup:** Exporta la base de datos regularmente desde phpMyAdmin.

4. **Timezone:** Configurada para Bolivia (America/La_Paz).

5. **Codificación:** UTF-8 para soporte de caracteres especiales (ñ, tildes, etc).

---

## 🎯 CONTACTO Y SOPORTE

Para más ayuda, consulta:

- **Manual completo:** `INSTRUCCIONES.md`
- **Test de conexión:** `http://localhost/sistema-medico/php/test-conexion.php`
- **phpMyAdmin:** `http://localhost/phpmyadmin`

---

**Sistema creado para:**  
**SSU-UNSXX - Universidad Nacional "Siglo XX"**  
Llallagua - Potosí - Bolivia

**Versión:** 1.0  
**Fecha:** Diciembre 2025
