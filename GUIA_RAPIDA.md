# ✅ GUÍA RÁPIDA DE INSTALACIÓN

## Sistema de Informes Médicos SSU-UNSXX

---

## 🎯 INSTALACIÓN EN 5 MINUTOS

### ☑️ PASO 1: DESCARGAR E INSTALAR XAMPP

```
[ ] 1. Ir a: https://www.apachefriends.org/
[ ] 2. Descargar XAMPP para Windows
[ ] 3. Ejecutar el instalador
[ ] 4. Instalar en: C:\xampp\
[ ] 5. Completar la instalación
```

---

### ☑️ PASO 2: INICIAR SERVICIOS

```
[ ] 1. Abrir "XAMPP Control Panel"
[ ] 2. Click en "Start" para Apache
[ ] 3. Click en "Start" para MySQL
[ ] 4. Esperar a que ambos estén en VERDE
```

**Verificación:**

- ✅ Apache debe mostrar: "Running" en verde
- ✅ MySQL debe mostrar: "Running" en verde

---

### ☑️ PASO 3: CREAR BASE DE DATOS

```
[ ] 1. Abrir navegador
[ ] 2. Ir a: http://localhost/phpmyadmin
[ ] 3. Click en pestaña "Importar"
[ ] 4. Click en "Seleccionar archivo"
[ ] 5. Buscar: database/informes_medicos.sql
[ ] 6. Click en "Continuar"
[ ] 7. Esperar mensaje: "Importación finalizada"
```

**Verificación:**

- ✅ En el panel izquierdo debe aparecer: `informes_medicos`
- ✅ Dentro debe haber 4 tablas

---

### ☑️ PASO 4: MOVER ARCHIVOS

```
[ ] 1. Copiar toda la carpeta del proyecto
[ ] 2. Pegar en: C:\xampp\htdocs\
[ ] 3. Renombrar a: sistema-medico
```

**Verificación:**

- ✅ Ruta final: `C:\xampp\htdocs\sistema-medico\`

---

### ☑️ PASO 5: PROBAR CONEXIÓN

```
[ ] 1. Abrir navegador
[ ] 2. Ir a: http://localhost/sistema-medico/php/test-conexion.php
[ ] 3. Verificar que TODO esté en VERDE ✅
```

**Si ves errores:**

- ❌ Revisar que MySQL esté ejecutándose
- ❌ Revisar que la base de datos se haya creado
- ❌ Ver INSTRUCCIONES.md → Solución de Problemas

---

### ☑️ PASO 6: ¡USAR EL SISTEMA!

```
[ ] 1. Ir a: http://localhost/sistema-medico/SSU-UNSXX INFORME MEDICO-V2.html
[ ] 2. Llenar el formulario
[ ] 3. Agregar pacientes
[ ] 4. Click en "Guardar Informe del Día"
```

---

## 🔧 CONFIGURACIÓN AVANZADA (Opcional)

### Cambiar Puerto de MySQL

Si el puerto 3306 está ocupado:

```
[ ] 1. Abrir XAMPP Control Panel
[ ] 2. Click en "Config" de MySQL
[ ] 3. Seleccionar "my.ini"
[ ] 4. Buscar: port=3306
[ ] 5. Cambiar a: port=3307
[ ] 6. Guardar y reiniciar MySQL
[ ] 7. Actualizar php/config.php → DB_PORT
```

### Cambiar Contraseña de MySQL

Para mayor seguridad:

```
[ ] 1. Ir a phpMyAdmin
[ ] 2. Click en "Cuentas de usuario"
[ ] 3. Editar usuario "root"
[ ] 4. Cambiar contraseña
[ ] 5. Actualizar php/config.php → DB_PASS
```

---

## 🌐 ACCESO DESDE OTRA COMPUTADORA

### En la misma red local:

```
EN LA COMPUTADORA SERVIDOR:
[ ] 1. Abrir CMD
[ ] 2. Ejecutar: ipconfig
[ ] 3. Anotar "Dirección IPv4" (ej: 192.168.1.100)
[ ] 4. Permitir acceso en firewall

EN LA COMPUTADORA CLIENTE:
[ ] 1. Abrir navegador
[ ] 2. Ir a: http://[IP_SERVIDOR]/sistema-medico/
[ ] 3. Ejemplo: http://192.168.1.100/sistema-medico/
```

---

## 🐛 SOLUCIÓN RÁPIDA DE PROBLEMAS

### ❌ "No se puede conectar a la base de datos"

```
[ ] Verificar que MySQL esté VERDE en XAMPP
[ ] Verificar que la base de datos exista en phpMyAdmin
[ ] Revisar credenciales en php/config.php
[ ] Ejecutar test-conexion.php para diagnóstico
```

### ❌ Error 404 - Página no encontrada

```
[ ] Verificar que Apache esté VERDE en XAMPP
[ ] Verificar la ruta: debe estar en C:\xampp\htdocs\
[ ] Verificar la URL: http://localhost/nombre-carpeta/
```

### ❌ "Access Denied" en MySQL

```
[ ] Abrir php/config.php
[ ] Verificar DB_USER = 'root'
[ ] Verificar DB_PASS = '' (vacío por defecto)
[ ] Si cambiaste la contraseña, actualizarla aquí
```

### ❌ No guarda los datos

```
[ ] Ejecutar test-conexion.php
[ ] Abrir consola del navegador (F12)
[ ] Buscar errores en la pestaña "Console"
[ ] Verificar que la API responda:
    http://localhost/sistema-medico/php/api.php?action=obtenerTodosInformes
```

### ❌ Puerto 80 ocupado (Apache no inicia)

```
[ ] Abrir XAMPP Control Panel
[ ] Click en "Config" → "httpd.conf"
[ ] Buscar: Listen 80
[ ] Cambiar a: Listen 8080
[ ] Guardar y reiniciar Apache
[ ] Usar: http://localhost:8080/sistema-medico/
```

---

## 📋 CHECKLIST FINAL

### Antes de usar el sistema:

```
[ ] ✅ XAMPP instalado
[ ] ✅ Apache ejecutándose (verde)
[ ] ✅ MySQL ejecutándose (verde)
[ ] ✅ Base de datos 'informes_medicos' creada
[ ] ✅ 4 tablas creadas (informes, pacientes, patologias_catalogo, usuarios)
[ ] ✅ Archivos en C:\xampp\htdocs\sistema-medico\
[ ] ✅ test-conexion.php muestra TODO en verde
[ ] ✅ Sistema accesible desde navegador
```

---

## 🎓 RECURSOS ADICIONALES

### Documentación:

- **Manual Completo:** `INSTRUCCIONES.md`
- **Resumen Ejecutivo:** `RESUMEN.md`
- **Arquitectura:** `ARQUITECTURA.md`
- **API:** Ver en `RESUMEN.md`

### URLs Importantes:

- **Sistema:** http://localhost/sistema-medico/SSU-UNSXX INFORME MEDICO-V2.html
- **Test:** http://localhost/sistema-medico/php/test-conexion.php
- **phpMyAdmin:** http://localhost/phpmyadmin
- **API:** http://localhost/sistema-medico/php/api.php

---

## 💡 CONSEJOS

### Para Desarrollo:

- ✅ Usar Google Chrome o Firefox
- ✅ Abrir consola del navegador (F12) para debug
- ✅ Mantener XAMPP siempre iniciado mientras trabajas
- ✅ Hacer backups de la base de datos regularmente

### Para Producción:

- ⚠️ Cambiar contraseña de MySQL
- ⚠️ Desactivar display_errors en PHP
- ⚠️ Implementar HTTPS
- ⚠️ Crear usuario MySQL específico
- ⚠️ Hacer backups automáticos

---

## 📞 ¿NECESITAS MÁS AYUDA?

1. **Primero:** Lee `INSTRUCCIONES.md` (guía completa)
2. **Segundo:** Ejecuta `test-conexion.php` para diagnóstico
3. **Tercero:** Revisa los logs:
   - Apache: `C:\xampp\apache\logs\error.log`
   - MySQL: `C:\xampp\mysql\data\*.err`

---

## ✨ ¡LISTO PARA EMPEZAR!

Si completaste todos los pasos ✅, tu sistema está funcionando.

**Próximo paso:**
Abrir el sistema y comenzar a registrar informes médicos!

```
URL: http://localhost/sistema-medico/SSU-UNSXX INFORME MEDICO-V2.html
```

---

**Sistema de Informes Médicos**  
SSU-UNSXX - Universidad Nacional "Siglo XX"  
Llallagua - Potosí - Bolivia

**Versión:** 1.0 | **Fecha:** Diciembre 2025
