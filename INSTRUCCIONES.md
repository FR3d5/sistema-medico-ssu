# 📋 MANUAL DE INSTALACIÓN Y CONFIGURACIÓN

## Sistema de Informes Médicos SSU-UNSXX

### Base de Datos MySQL en XAMPP

---

## 📚 ÍNDICE

1. [Requisitos Previos](#requisitos-previos)
2. [Instalación de la Base de Datos](#instalación-de-la-base-de-datos)
3. [Configuración del Sistema](#configuración-del-sistema)
4. [Estructura de Archivos](#estructura-de-archivos)
5. [Verificación de la Instalación](#verificación-de-la-instalación)
6. [Solución de Problemas](#solución-de-problemas)
7. [Uso de la API](#uso-de-la-api)

---

## ✅ REQUISITOS PREVIOS

Antes de comenzar, asegúrate de tener instalado:

- **XAMPP** (versión 7.4 o superior)
  - Descarga: https://www.apachefriends.org/
- **Navegador web** actualizado (Chrome, Firefox, Edge)
- Los siguientes servicios de XAMPP activos:
  - ✅ Apache
  - ✅ MySQL

---

## 🗄️ INSTALACIÓN DE LA BASE DE DATOS

### Paso 1: Iniciar XAMPP

1. Abre el **Panel de Control de XAMPP**
2. Inicia los servicios:
   - Haz clic en **"Start"** en Apache
   - Haz clic en **"Start"** en MySQL
3. Espera a que ambos servicios muestren el estado en **verde**

### Paso 2: Acceder a phpMyAdmin

1. Abre tu navegador
2. Navega a: `http://localhost/phpmyadmin`
3. Deberías ver la interfaz de phpMyAdmin

### Paso 3: Crear la Base de Datos

**OPCIÓN A: Importar el archivo SQL (RECOMENDADO)**

1. En phpMyAdmin, haz clic en la pestaña **"Importar"**
2. Haz clic en **"Seleccionar archivo"**
3. Busca y selecciona el archivo: `database/informes_medicos.sql`
4. Asegúrate de que el **"Conjunto de caracteres del archivo"** sea **utf8**
5. Haz clic en **"Continuar"** en la parte inferior
6. Espera a que termine la importación
7. Deberías ver el mensaje: **"Importación finalizada correctamente"**

**OPCIÓN B: Copiar y pegar el código SQL**

1. En phpMyAdmin, haz clic en la pestaña **"SQL"**
2. Abre el archivo `database/informes_medicos.sql` con un editor de texto
3. Copia **TODO** el contenido del archivo
4. Pega el contenido en el campo de texto de phpMyAdmin
5. Haz clic en **"Continuar"**
6. Espera a que termine la ejecución

### Paso 4: Verificar la Creación

1. En el panel izquierdo de phpMyAdmin, deberías ver **"informes_medicos"**
2. Haz clic en el nombre de la base de datos
3. Deberías ver las siguientes tablas:
   - ✅ `informes`
   - ✅ `pacientes`
   - ✅ `patologias_catalogo`
   - ✅ `usuarios`
   - ✅ `vista_resumen_diario` (vista)
   - ✅ `vista_estadisticas_patologia` (vista)

---

## ⚙️ CONFIGURACIÓN DEL SISTEMA

### Paso 1: Ubicar los Archivos

Asegúrate de que tu proyecto esté en la carpeta de XAMPP:

```
C:\xampp\htdocs\sistema-andres\
```

O en tu ubicación actual:

```
C:\Users\usser\Desktop\univercidad materias\practicas\sistema andres\
```

**IMPORTANTE:** Si usas la ubicación del escritorio, necesitas crear un **Virtual Host** o mover los archivos a `htdocs`.

### Paso 2: Mover Archivos a htdocs (si es necesario)

1. Copia toda la carpeta del proyecto
2. Pega en: `C:\xampp\htdocs\`
3. Renombra a `sistema-medico` (sin espacios)
4. Tu ruta final será: `C:\xampp\htdocs\sistema-medico\`

### Paso 3: Configurar la Conexión

El archivo `php/config.php` ya está configurado con los valores por defecto de XAMPP:

```php
define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_NAME', 'informes_medicos');
define('DB_USER', 'root');
define('DB_PASS', '');
```

**SI MODIFICASTE LA CONFIGURACIÓN DE XAMPP:**

1. Abre el archivo `php/config.php`
2. Modifica los valores según tu configuración:
   - `DB_HOST`: Normalmente `localhost`
   - `DB_PORT`: Normalmente `3306`
   - `DB_USER`: Si creaste un usuario diferente a `root`
   - `DB_PASS`: Si configuraste una contraseña para MySQL

---

## 📁 ESTRUCTURA DE ARCHIVOS

Tu proyecto debe tener la siguiente estructura:

```
sistema-medico/
│
├── database/
│   └── informes_medicos.sql          # Script de creación de BD
│
├── php/
│   ├── config.php                     # Configuración de conexión
│   └── api.php                        # API REST del sistema
│
├── SSU-UNSXX INFORME MEDICO-V2.html   # Interfaz del sistema
│
└── INSTRUCCIONES.md                   # Este archivo
```

---

## ✔️ VERIFICACIÓN DE LA INSTALACIÓN

### Prueba 1: Verificar la Conexión PHP

1. Crea un archivo llamado `test-conexion.php` en la carpeta `php/`:

```php
<?php
require_once 'config.php';

try {
    $db = getDB();
    echo "✅ Conexión exitosa a la base de datos<br>";
    echo "📊 Base de datos: " . DB_NAME . "<br>";

    $stmt = $db->query("SELECT COUNT(*) as total FROM informes");
    $result = $stmt->fetch();
    echo "📋 Total de informes: " . $result['total'] . "<br>";

} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage();
}
?>
```

2. Abre tu navegador y ve a: `http://localhost/sistema-medico/php/test-conexion.php`
3. Deberías ver: **"✅ Conexión exitosa a la base de datos"**

### Prueba 2: Verificar la API

1. Abre tu navegador
2. Ve a: `http://localhost/sistema-medico/php/api.php?action=obtenerTodosInformes`
3. Deberías ver una respuesta JSON como:

```json
{
  "success": true,
  "informes": [],
  "total": 0
}
```

---

## 🔧 SOLUCIÓN DE PROBLEMAS

### ❌ Error: "No se puede conectar a la base de datos"

**Causa:** MySQL no está ejecutándose

**Solución:**

1. Abre el Panel de Control de XAMPP
2. Verifica que MySQL esté iniciado (en verde)
3. Si está en rojo, haz clic en "Start"
4. Si no inicia, verifica que el puerto 3306 no esté ocupado

### ❌ Error: "Access denied for user 'root'@'localhost'"

**Causa:** Contraseña incorrecta

**Solución:**

1. Abre `php/config.php`
2. Verifica que `DB_PASS` tenga la contraseña correcta
3. Por defecto en XAMPP es vacía: `define('DB_PASS', '');`

### ❌ Error: "Unknown database 'informes_medicos'"

**Causa:** La base de datos no fue creada

**Solución:**

1. Ve a phpMyAdmin
2. Ejecuta el archivo SQL nuevamente
3. Verifica que aparezca la base de datos en el panel izquierdo

### ❌ Error 404 al abrir el sistema

**Causa:** El proyecto no está en htdocs o la URL es incorrecta

**Solución:**

1. Verifica que el proyecto esté en `C:\xampp\htdocs\`
2. La URL debe ser: `http://localhost/nombre-carpeta/`
3. Si está en otra ubicación, configura un Virtual Host

### ❌ El sistema no guarda los datos

**Causa:** La conexión a la API no está configurada

**Solución:**

1. Verifica que Apache esté ejecutándose
2. Abre la consola del navegador (F12)
3. Busca errores de conexión
4. Verifica la URL de la API en el código JavaScript

---

## 🔌 USO DE LA API

### Configurar la URL base

En tu archivo HTML, agrega al inicio del `<script>`:

```javascript
// URL base de la API (ajustar según tu configuración)
const API_BASE_URL = "http://localhost/sistema-medico/php/api.php";
```

### Endpoints Disponibles

#### 1. **Guardar Informe**

```javascript
POST api.php?action=guardarInforme

Body:
{
  "fecha": "2025-12-15",
  "encabezado": {
    "servicio": "Medicina General",
    "medico": "Dr. Juan Pérez",
    "horas": "08:00-12:00",
    "clave": "MG001",
    "enfermera": "Lic. María"
  },
  "rows": [
    {
      "nombre": "Juan Pérez",
      "matricula": "M-12345",
      "edad": 45,
      "sexo": "M",
      // ... resto de campos
    }
  ]
}
```

#### 2. **Obtener Informe por Fecha**

```javascript
GET api.php?action=obtenerInforme&fecha=2025-12-15
```

#### 3. **Obtener Todos los Informes**

```javascript
GET api.php?action=obtenerTodosInformes
```

#### 4. **Obtener Informes por Rango**

```javascript
GET api.php?action=obtenerInformesPorRango&fecha_inicio=2025-01-01&fecha_fin=2025-12-31
```

#### 5. **Eliminar Informe**

```javascript
DELETE api.php?action=eliminarInforme

Body:
{
  "fecha": "2025-12-15"
}
```

#### 6. **Estadísticas**

```javascript
GET api.php?action=estadisticas&tipo=general
```

#### 7. **Exportar Datos**

```javascript
GET api.php?action=exportar
```

---

## 📱 ACCESO DESDE OTROS DISPOSITIVOS

### En la Misma Red Local

1. **Encuentra tu IP local:**

   - Abre CMD o PowerShell
   - Ejecuta: `ipconfig`
   - Busca **"Dirección IPv4"** (ej: `192.168.1.100`)

2. **Configura XAMPP:**

   - Abre `C:\xampp\apache\conf\extra\httpd-xampp.conf`
   - Busca la sección que dice `Require local`
   - Cámbiala por: `Require all granted`
   - Reinicia Apache

3. **Accede desde otro dispositivo:**
   - Usa: `http://192.168.1.100/sistema-medico/`

### Configurar Firewall

Si no puedes acceder desde otros dispositivos:

1. Abre **Windows Firewall**
2. Permite el puerto **80** (HTTP) y **443** (HTTPS)
3. Permite a Apache en las reglas entrantes

---

## 🔒 SEGURIDAD

### Recomendaciones para Producción

1. **Cambiar contraseña de MySQL:**

   ```sql
   ALTER USER 'root'@'localhost' IDENTIFIED BY 'tu_contraseña_segura';
   ```

2. **Crear usuario específico:**

   ```sql
   CREATE USER 'informes_user'@'localhost' IDENTIFIED BY 'contraseña_segura';
   GRANT ALL PRIVILEGES ON informes_medicos.* TO 'informes_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. **Actualizar config.php:**

   ```php
   define('DB_USER', 'informes_user');
   define('DB_PASS', 'contraseña_segura');
   define('APP_DEBUG', false); // Desactivar en producción
   ```

4. **Implementar HTTPS** usando certificados SSL

---

## 📞 SOPORTE

Si tienes problemas adicionales:

1. Revisa los logs de Apache: `C:\xampp\apache\logs\error.log`
2. Revisa los logs de MySQL: `C:\xampp\mysql\data\*.err`
3. Usa la consola del navegador (F12) para ver errores JavaScript

---

## 🎉 ¡INSTALACIÓN COMPLETA!

Si llegaste hasta aquí sin errores, tu sistema está listo para usarse.

**Próximos pasos:**

1. Abre el sistema en: `http://localhost/sistema-medico/SSU-UNSXX INFORME MEDICO-V2.html`
2. Prueba guardar un informe
3. Verifica que los datos se guarden en la base de datos (phpMyAdmin)

---

**Fecha de creación:** Diciembre 2025  
**Versión:** 1.0  
**Sistema:** SSU-UNSXX Universidad Nacional "Siglo XX"
