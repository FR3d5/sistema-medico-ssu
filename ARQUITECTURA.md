# 🏗️ DIAGRAMA DE ARQUITECTURA DEL SISTEMA

```
┌─────────────────────────────────────────────────────────────────┐
│                    SISTEMA DE INFORMES MÉDICOS                   │
│                     SSU-UNSXX - Universidad Nacional Siglo XX    │
└─────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────┐
│                         ARQUITECTURA DEL SISTEMA                       │
└───────────────────────────────────────────────────────────────────────┘

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  CAPA 1: PRESENTACIÓN (Frontend)                                   ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

    ┌────────────────────────────────────────────────┐
    │   SSU-UNSXX INFORME MEDICO-V2.html            │
    │   ─────────────────────────────────────       │
    │   • Formulario de ingreso de datos            │
    │   • Tablas dinámicas de pacientes             │
    │   • Gráficos estadísticos (Chart.js)          │
    │   • Sistema de reportes                        │
    │   • Exportación a CSV                          │
    └────────────────────────────────────────────────┘
                       │
                       │ JavaScript Fetch API
                       │ (HTTP Requests)
                       ↓

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  CAPA 2: LÓGICA DE NEGOCIO (Backend - PHP)                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

    ┌────────────────────────────────────────────────┐
    │              php/api.php                       │
    │   ─────────────────────────────────           │
    │   RESTful API Endpoints:                       │
    │                                                │
    │   POST   → guardarInforme                      │
    │   GET    → obtenerInforme                      │
    │   GET    → obtenerTodosInformes               │
    │   GET    → obtenerInformesPorRango            │
    │   DELETE → eliminarInforme                     │
    │   GET    → estadisticas                        │
    │   GET    → exportar                            │
    └────────────────────────────────────────────────┘
                       │
                       │ requires
                       ↓
    ┌────────────────────────────────────────────────┐
    │            php/config.php                      │
    │   ─────────────────────────────────           │
    │   • Configuración de base de datos             │
    │   • Clase Database (Singleton)                 │
    │   • Funciones auxiliares                       │
    │   • Manejo de errores                          │
    │   • Validaciones                               │
    └────────────────────────────────────────────────┘
                       │
                       │ PDO Connection
                       ↓

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  CAPA 3: PERSISTENCIA (Base de Datos MySQL)                       ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

    ┌────────────────────────────────────────────────┐
    │         Base de Datos: informes_medicos        │
    └────────────────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┬─────────────┐
        ↓                             ↓             ↓

┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  TABLA:      │  │  TABLA:      │  │  TABLA:      │  │  TABLA:      │
│  informes    │  │  pacientes   │  │ patologias_  │  │  usuarios    │
│              │  │              │  │  catalogo    │  │              │
│  • id        │  │  • id        │  │  • id        │  │  • id        │
│  • fecha ◄───┼──┼─ • informe_id│  │  • nombre    │  │  • usuario   │
│  • servicio  │  │  • num_orden │  │  • codigo    │  │  • password  │
│  • medico    │  │  • nombre    │  │  • desc.     │  │  • rol       │
│  • horas     │  │  • matricula │  │  • activo    │  │  • activo    │
│  • clave     │  │  • edad      │  │              │  │              │
│  • enfermera │  │  • sexo      │  └──────────────┘  └──────────────┘
│              │  │  • consulta  │
└──────────────┘  │  • tipo_aseg.│
                  │  • patologia │
                  │  • diagnost. │
                  └──────────────┘

        ┌────────────────────────────────────────┐
        │  VISTAS SQL:                           │
        │  • vista_resumen_diario                │
        │  • vista_estadisticas_patologia        │
        └────────────────────────────────────────┘

        ┌────────────────────────────────────────┐
        │  PROCEDIMIENTOS ALMACENADOS:           │
        │  • sp_obtener_informe_dia              │
        │  • sp_guardar_informe                  │
        │  • sp_estadisticas_mes                 │
        │  • sp_estadisticas_anio                │
        └────────────────────────────────────────┘


┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  INFRAESTRUCTURA (XAMPP)                                          ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

        ┌────────────────────┐      ┌────────────────────┐
        │   Apache Server    │      │   MySQL Server     │
        │   Puerto: 80       │      │   Puerto: 3306     │
        │   (HTTP)           │      │   (Database)       │
        └────────────────────┘      └────────────────────┘
                  │                          │
                  └──────────┬───────────────┘
                             ↓
                    ┌───────────────────┐
                    │   XAMPP           │
                    │   C:\xampp\       │
                    │   • htdocs/       │
                    │   • mysql/data/   │
                    │   • php/          │
                    └───────────────────┘


════════════════════════════════════════════════════════════════════

                    FLUJO DE DATOS TÍPICO

════════════════════════════════════════════════════════════════════

1. GUARDAR INFORME
   ─────────────────

   Usuario                HTML                 API               Base de Datos
     │                     │                    │                      │
     │ (1) Llena          │                    │                      │
     │     formulario     │                    │                      │
     │                     │                    │                      │
     │ (2) Click          │                    │                      │
     │    "Guardar"       │                    │                      │
     ├───────────────────►│                    │                      │
     │                     │ (3) POST          │                      │
     │                     │    /api.php       │                      │
     │                     ├───────────────────►│                      │
     │                     │                    │ (4) BEGIN TRANS     │
     │                     │                    ├─────────────────────►│
     │                     │                    │                      │
     │                     │                    │ (5) INSERT informe  │
     │                     │                    ├─────────────────────►│
     │                     │                    │                      │
     │                     │                    │ (6) INSERT pacientes│
     │                     │                    ├─────────────────────►│
     │                     │                    │                      │
     │                     │                    │ (7) COMMIT          │
     │                     │                    ├─────────────────────►│
     │                     │                    │                      │
     │                     │ (8) Response JSON  │                      │
     │                     │◄───────────────────┤                      │
     │ (9) Alerta         │                    │                      │
     │    "✅ Guardado"  │                    │                      │
     │◄───────────────────┤                    │                      │


2. CARGAR INFORME
   ────────────────

   Usuario                HTML                 API               Base de Datos
     │                     │                    │                      │
     │ (1) Selecciona     │                    │                      │
     │     fecha          │                    │                      │
     ├───────────────────►│                    │                      │
     │                     │ (2) GET           │                      │
     │                     │    /api.php       │                      │
     │                     ├───────────────────►│                      │
     │                     │                    │ (3) SELECT informe  │
     │                     │                    ├─────────────────────►│
     │                     │                    │                      │
     │                     │                    │ (4) SELECT pacientes│
     │                     │                    ├─────────────────────►│
     │                     │                    │◄─────────────────────┤
     │                     │ (5) Response JSON  │                      │
     │                     │◄───────────────────┤                      │
     │ (6) Render         │                    │                      │
     │     datos          │                    │                      │
     │◄───────────────────┤                    │                      │


════════════════════════════════════════════════════════════════════

                  MODELO DE DATOS SIMPLIFICADO

════════════════════════════════════════════════════════════════════

    INFORME (Encabezado)
    ────────────────────
    • Fecha
    • Servicio médico
    • Doctor
    • Horario
    • Clave
    • Enfermera
         │
         │ (1 a muchos)
         ↓
    PACIENTES (Detalle)
    ───────────────────
    • Datos personales
    • Consulta realizada
    • Tipo de asegurado
    • Prescripciones
    • Exámenes
    • Diagnóstico


════════════════════════════════════════════════════════════════════

                     SEGURIDAD Y VALIDACIONES

════════════════════════════════════════════════════════════════════

Frontend (JavaScript):
  ✓ Validación de formularios
  ✓ Sanitización básica

Backend (PHP):
  ✓ Validación de tipos de datos
  ✓ Sanitización de entradas
  ✓ Prepared Statements (SQL Injection)
  ✓ Manejo de transacciones
  ✓ Headers CORS

Base de Datos:
  ✓ Integridad referencial
  ✓ Restricciones de tipo (ENUM)
  ✓ Cascada en eliminaciones
  ✓ Índices para rendimiento


════════════════════════════════════════════════════════════════════

                    TECNOLOGÍAS UTILIZADAS

════════════════════════════════════════════════════════════════════

Frontend:
  • HTML5
  • CSS3
  • JavaScript (ES6+)
  • Chart.js (gráficos)
  • Fetch API (AJAX)

Backend:
  • PHP 7.4+
  • PDO (PHP Data Objects)

Base de Datos:
  • MySQL 5.7+ / MariaDB 10+
  • InnoDB Engine
  • UTF-8 Encoding

Servidor:
  • Apache HTTP Server
  • XAMPP Control Panel


════════════════════════════════════════════════════════════════════
```
