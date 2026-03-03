-- =============================================
-- COMPLEMENTO: TABLAS PARA RECETAS MÉDICAS
-- SSU-UNSXX Universidad Nacional "Siglo XX"
-- =============================================

USE informes_medicos;

-- =============================================
-- TABLA: medicamentos
-- Catálogo de medicamentos disponibles
-- =============================================
CREATE TABLE IF NOT EXISTS medicamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL UNIQUE,
    presentacion VARCHAR(100),         -- Ej: Tabletas, Jarabe, etc.
    concentracion VARCHAR(100),        -- Ej: 500mg, 5ml/100mg
    stock_actual INT DEFAULT 0,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA: recetas
-- Almacena el encabezado de la receta médica
-- =============================================
CREATE TABLE IF NOT EXISTS recetas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero INT NOT NULL,              -- Número correlativo de la receta
    fecha_emision DATETIME NOT NULL,  -- Fecha y hora de creación de la receta
    fecha_consulta DATE,              -- Fecha de la consulta médica
    paciente VARCHAR(255) NOT NULL,   -- Nombre completo del paciente
    interno VARCHAR(50),              -- Código interno (si aplica)
    matricula VARCHAR(50),            -- Número de matrícula del asegurado
    tipo_paciente VARCHAR(50),        -- Tipo (AFILIADO, TITULAR, etc.)
    procedimiento VARCHAR(100),       -- Origen (CONSULTA EXTERNA, EMERGENCIA, etc.)
    medico VARCHAR(255),              -- Nombre del médico que prescribe
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_numero (numero),
    INDEX idx_fecha (fecha_emision),
    INDEX idx_paciente (paciente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA: receta_medicamentos
-- Almacena los ítems de cada receta
-- =============================================
CREATE TABLE IF NOT EXISTS receta_medicamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    receta_id INT NOT NULL,           -- Relación con la cabecera de la receta
    nombre VARCHAR(255) NOT NULL,     -- Nombre del medicamento
    cantidad INT DEFAULT 1,           -- Cantidad recetada
    indicacion TEXT,                  -- Instrucciones (ej: cada 8 horas por 3 días)
    via VARCHAR(50),                  -- Vía de administración (ORAL, TÓPICA, etc.)
    FOREIGN KEY (receta_id) REFERENCES recetas(id) ON DELETE CASCADE,
    INDEX idx_receta (receta_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- VISTA: vista_recetas_detalladas
-- Permite ver las recetas con sus medicamentos
-- =============================================
CREATE OR REPLACE VIEW vista_recetas_detalladas AS
SELECT 
    r.id,
    r.numero,
    r.fecha_emision,
    r.paciente,
    r.matricula,
    r.medico,
    COUNT(rm.id) as total_medicamentos
FROM recetas r
LEFT JOIN receta_medicamentos rm ON r.id = rm.receta_id
GROUP BY r.id;

