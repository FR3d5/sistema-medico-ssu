-- =============================================
-- BASE DE DATOS: SISTEMA DE INFORMES MÉDICOS
-- SSU-UNSXX Universidad Nacional "Siglo XX"
-- =============================================

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS informes_medicos
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE informes_medicos;

-- =============================================
-- TABLA: informes
-- Almacena el encabezado de cada informe diario
-- =============================================
CREATE TABLE informes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha DATE NOT NULL,
    servicio VARCHAR(100),
    medico VARCHAR(100),
    horas_consulta VARCHAR(20),
    clave VARCHAR(50),
    enfermera VARCHAR(100),
    asegurados BOOLEAN DEFAULT FALSE,
    titular_checkbox BOOLEAN DEFAULT FALSE,
    suplente_checkbox BOOLEAN DEFAULT FALSE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_fecha (fecha),
    INDEX idx_fecha_medico (fecha, medico)
) ENGINE=InnoDB;

-- =============================================
-- TABLA: pacientes
-- Almacena los datos de cada paciente atendido
-- =============================================
CREATE TABLE pacientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    informe_id INT NOT NULL,
    numero_orden INT NOT NULL,
    nombre_completo VARCHAR(200),
    matricula VARCHAR(50),
    edad INT,
    sexo ENUM('M', 'F', '') DEFAULT '',
    consulta ENUM('P', 'S', '') DEFAULT '',
    tipo_asegurado ENUM('Titular', 'Beneficiario', 'Universitario', 'Particular', '') DEFAULT '',
    num_prescripciones INT DEFAULT 0,
    laboratorio ENUM('Sí', 'No', '') DEFAULT '',
    rayos_x BOOLEAN DEFAULT FALSE,
    transferencias ENUM('Sí', 'No', '') DEFAULT '',
    otros BOOLEAN DEFAULT FALSE,
    patologia VARCHAR(255),
    diagnostico TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (informe_id) REFERENCES informes(id) ON DELETE CASCADE,
    INDEX idx_informe (informe_id),
    INDEX idx_fecha_orden (informe_id, numero_orden)
) ENGINE=InnoDB;

-- =============================================
-- TABLA: patologias_catalogo (opcional)
-- Catálogo de patologías para consistencia
-- =============================================
CREATE TABLE patologias_catalogo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL UNIQUE,
    codigo VARCHAR(20),
    descripcion TEXT,
    activo BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- Insertar patologías predefinidas
INSERT INTO patologias_catalogo (nombre) VALUES
('Enfermedades del Sistema Respiratorio'),
('Afecciones del Sistema Digestivo'),
('Afecciones Musculo Esqueleticas'),
('Enfermedades del Sistema Nervioso Central y Pereferico'),
('Enfermedades Renales'),
('Enfermedades Gineco - Obstétricas'),
('Enfermedades de la Piel y Faneras'),
('Afecciones Osteoarticuladas'),
('Afecciones Metabólicas y Endocrinológicas'),
('Afecciones Oftalmologicas'),
('Afecciones del Sistema Cardiovascular'),
('Control Prenatal'),
('Otras Patologias');

-- =============================================
-- TABLA: usuarios (opcional - para autenticación)
-- =============================================
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(100),
    rol ENUM('admin', 'medico', 'enfermera', 'usuario') DEFAULT 'usuario',
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_acceso TIMESTAMP NULL
) ENGINE=InnoDB;

-- Crear usuario administrador por defecto
-- Usuario: admin, Password: admin123 (cambiar después de instalación)
INSERT INTO usuarios (usuario, password, nombre_completo, rol) VALUES
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrador del Sistema', 'admin');

-- =============================================
-- VISTAS ÚTILES
-- =============================================

-- Vista resumen de informes diarios
CREATE VIEW vista_resumen_diario AS
SELECT 
    i.id,
    i.fecha,
    i.servicio,
    i.medico,
    COUNT(p.id) as total_pacientes,
    SUM(CASE WHEN p.tipo_asegurado = 'Titular' THEN 1 ELSE 0 END) as titulares,
    SUM(CASE WHEN p.tipo_asegurado = 'Beneficiario' THEN 1 ELSE 0 END) as beneficiarios,
    SUM(CASE WHEN p.tipo_asegurado = 'Universitario' THEN 1 ELSE 0 END) as universitarios,
    SUM(CASE WHEN p.tipo_asegurado = 'Particular' THEN 1 ELSE 0 END) as particulares,
    SUM(CASE WHEN p.sexo = 'M' THEN 1 ELSE 0 END) as masculino,
    SUM(CASE WHEN p.sexo = 'F' THEN 1 ELSE 0 END) as femenino
FROM informes i
LEFT JOIN pacientes p ON i.id = p.informe_id
GROUP BY i.id, i.fecha, i.servicio, i.medico
ORDER BY i.fecha DESC;

-- Vista de estadísticas por patología
CREATE VIEW vista_estadisticas_patologia AS
SELECT 
    p.patologia,
    COUNT(*) as total_casos,
    COUNT(DISTINCT i.fecha) as dias_registrados,
    AVG(p.edad) as edad_promedio
FROM pacientes p
INNER JOIN informes i ON p.informe_id = i.id
WHERE p.patologia IS NOT NULL AND p.patologia != ''
GROUP BY p.patologia
ORDER BY total_casos DESC;

-- =============================================
-- PROCEDIMIENTOS ALMACENADOS
-- =============================================

DELIMITER $$

-- Procedimiento para obtener informe completo de un día
CREATE PROCEDURE sp_obtener_informe_dia(IN fecha_informe DATE)
BEGIN
    SELECT * FROM informes WHERE fecha = fecha_informe;
    SELECT * FROM pacientes WHERE informe_id = (SELECT id FROM informes WHERE fecha = fecha_informe)
    ORDER BY numero_orden;
END$$

-- Procedimiento para guardar informe completo
CREATE PROCEDURE sp_guardar_informe(
    IN p_fecha DATE,
    IN p_servicio VARCHAR(100),
    IN p_medico VARCHAR(100),
    IN p_horas VARCHAR(20),
    IN p_clave VARCHAR(50),
    IN p_enfermera VARCHAR(100)
)
BEGIN
    INSERT INTO informes (fecha, servicio, medico, horas_consulta, clave, enfermera)
    VALUES (p_fecha, p_servicio, p_medico, p_horas, p_clave, p_enfermera)
    ON DUPLICATE KEY UPDATE
        servicio = p_servicio,
        medico = p_medico,
        horas_consulta = p_horas,
        clave = p_clave,
        enfermera = p_enfermera;
    
    SELECT LAST_INSERT_ID() as informe_id;
END$$

-- Procedimiento para estadísticas mensuales
CREATE PROCEDURE sp_estadisticas_mes(IN mes INT, IN anio INT)
BEGIN
    SELECT 
        DATE_FORMAT(i.fecha, '%Y-%m-%d') as fecha,
        COUNT(p.id) as total_pacientes,
        SUM(CASE WHEN p.tipo_asegurado = 'Titular' THEN 1 ELSE 0 END) as titulares,
        SUM(CASE WHEN p.tipo_asegurado = 'Beneficiario' THEN 1 ELSE 0 END) as beneficiarios,
        SUM(CASE WHEN p.tipo_asegurado = 'Universitario' THEN 1 ELSE 0 END) as universitarios,
        SUM(CASE WHEN p.tipo_asegurado = 'Particular' THEN 1 ELSE 0 END) as particulares
    FROM informes i
    LEFT JOIN pacientes p ON i.id = p.informe_id
    WHERE MONTH(i.fecha) = mes AND YEAR(i.fecha) = anio
    GROUP BY i.fecha
    ORDER BY i.fecha;
END$$

-- Procedimiento para estadísticas anuales
CREATE PROCEDURE sp_estadisticas_anio(IN anio INT)
BEGIN
    SELECT 
        DATE_FORMAT(i.fecha, '%Y-%m') as mes,
        COUNT(p.id) as total_pacientes,
        SUM(CASE WHEN p.tipo_asegurado = 'Titular' THEN 1 ELSE 0 END) as titulares,
        SUM(CASE WHEN p.tipo_asegurado = 'Beneficiario' THEN 1 ELSE 0 END) as beneficiarios,
        SUM(CASE WHEN p.tipo_asegurado = 'Universitario' THEN 1 ELSE 0 END) as universitarios,
        SUM(CASE WHEN p.tipo_asegurado = 'Particular' THEN 1 ELSE 0 END) as particulares
    FROM informes i
    LEFT JOIN pacientes p ON i.id = p.informe_id
    WHERE YEAR(i.fecha) = anio
    GROUP BY DATE_FORMAT(i.fecha, '%Y-%m')
    ORDER BY mes;
END$$

DELIMITER ;

-- =============================================
-- DATOS DE EJEMPLO (opcional)
-- =============================================
-- Descomentar si deseas datos de prueba

/*
INSERT INTO informes (fecha, servicio, medico, horas_consulta, clave, enfermera) VALUES
('2025-12-15', 'Medicina General', 'Dr. Juan Pérez', '08:00-12:00', 'MG001', 'Lic. María González');

SET @ultimo_informe = LAST_INSERT_ID();

INSERT INTO pacientes (informe_id, numero_orden, nombre_completo, matricula, edad, sexo, consulta, tipo_asegurado, num_prescripciones, laboratorio, rayos_x, transferencias, otros, patologia, diagnostico) VALUES
(@ultimo_informe, 1, 'Pedro López García', 'M-12345', 45, 'M', 'P', 'Titular', 2, 'Sí', FALSE, 'No', FALSE, 'Enfermedades del Sistema Respiratorio', 'Resfriado común'),
(@ultimo_informe, 2, 'Ana María Rodríguez', 'M-54321', 28, 'F', 'P', 'Beneficiario', 1, 'No', FALSE, 'No', FALSE, 'Control Prenatal', 'Control prenatal regular');
*/

-- =============================================
-- PERMISOS Y OPTIMIZACIÓN
-- =============================================

-- Optimizar tablas
OPTIMIZE TABLE informes;
OPTIMIZE TABLE pacientes;

-- =============================================
-- INFORMACIÓN DE LA BASE DE DATOS
-- =============================================
SELECT 
    'BASE DE DATOS CREADA CORRECTAMENTE' as estado,
    DATABASE() as base_datos,
    VERSION() as version_mysql,
    NOW() as fecha_instalacion;

-- Mostrar tablas creadas
SHOW TABLES;

-- Mostrar estructura de informes
DESCRIBE informes;

-- Mostrar estructura de pacientes
DESCRIBE pacientes;
