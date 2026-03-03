<?php
/**
 * =============================================
 * API REST - Sistema de Informes Médicos
 * SSU-UNSXX Universidad Nacional "Siglo XX"
 * =============================================
 */

require_once 'config.php';

/**
 * Obtener método HTTP
 */
$method = $_SERVER['REQUEST_METHOD'];

/**
 * Obtener acción desde parámetros
 */
$action = isset($_GET['action']) ? sanitize($_GET['action']) : '';

/**
 * Obtener datos del cuerpo de la solicitud
 */
$inputData = file_get_contents('php://input');
$requestData = json_decode($inputData, true);

try {
    $db = getDB();

    switch ($action) {

        // ==================== GUARDAR INFORME ====================
        case 'guardarInforme':
            if ($method !== 'POST') {
                jsonResponse(['success' => false, 'error' => 'Método no permitido'], 405);
            }

            $fecha = $requestData['fecha'] ?? '';
            $encabezado = $requestData['encabezado'] ?? [];
            $rows = $requestData['rows'] ?? [];

            if (!validarFecha($fecha)) {
                jsonResponse(['success' => false, 'error' => 'Fecha inválida'], 400);
            }

            if (empty($rows)) {
                jsonResponse(['success' => false, 'error' => 'No hay datos de pacientes'], 400);
            }

            // Iniciar transacción
            $db->beginTransaction();

            try {
                // Verificar si ya existe un informe para esta fecha, MEDICO o CLAVE
                $medico = $encabezado['medico'] ?? '';
                $clave = $encabezado['clave'] ?? '';

                // Si viene un ID, intentamos actualizar ese ID específico
                $informeId = $requestData['id'] ?? null;
                $informeExistente = null;

                if ($informeId) {
                    $stmt = $db->prepare("SELECT id FROM informes WHERE id = ?");
                    $stmt->execute([$informeId]);
                    $informeExistente = $stmt->fetch();
                } else {
                    // Si no, buscamos por fecha Y (medico O clave)
                    // Usamos TRIM y case-insensitive para el médico
                    $sql = "SELECT id FROM informes WHERE fecha = ? AND (TRIM(medico) LIKE ? OR (clave != '' AND clave = ?)) ORDER BY id LIMIT 1";

                    // Si es MySQL, LIKE no es case-sensitive por defecto para varchar ci.
                    // Pero TRIM es util.
                    $stmt = $db->prepare($sql);
                    $stmt->execute([$fecha, trim($medico), $clave]);
                    $informeExistente = $stmt->fetch();
                }

                if ($informeExistente) {
                    // Si encontramos uno y NO venía ID explicitamente, esto es un intento de crear duplicado por "Guardar" de nuevo.
                    // Si el usuario quería editar SE DEBERÍA haber mandado el ID.
                    // Si el sistema perdió el ID, asumimos que quiere actualizar el existente en vez de crear otro.

                    // Actualizar informe existente
                    $stmt = $db->prepare("
                        UPDATE informes SET 
                            servicio = ?, 
                            medico = ?, 
                            horas_consulta = ?, 
                            clave = ?, 
                            enfermera = ?,
                            asegurados = ?,
                            titular_checkbox = ?,
                            suplente_checkbox = ?
                        WHERE id = ?
                    ");
                    $stmt->execute([
                        $encabezado['servicio'] ?? '',
                        $medico,
                        $encabezado['horas'] ?? '',
                        $encabezado['clave'] ?? '',
                        $encabezado['enfermera'] ?? '',
                        $encabezado['asegurados'] ?? 0,
                        $encabezado['titular'] ?? 0,
                        $encabezado['suplente'] ?? 0,
                        $informeExistente['id']
                    ]);
                    $informeId = $informeExistente['id'];

                    // Eliminar pacientes anteriores para reescribirlos
                    $stmt = $db->prepare("DELETE FROM pacientes WHERE informe_id = ?");
                    $stmt->execute([$informeId]);

                } else {
                    // Crear nuevo informe
                    $stmt = $db->prepare("
                        INSERT INTO informes (fecha, servicio, medico, horas_consulta, clave, enfermera, asegurados, titular_checkbox, suplente_checkbox)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ");
                    $stmt->execute([
                        $fecha,
                        $encabezado['servicio'] ?? '',
                        $medico,
                        $encabezado['horas'] ?? '',
                        $encabezado['clave'] ?? '',
                        $encabezado['enfermera'] ?? '',
                        $encabezado['asegurados'] ?? 0,
                        $encabezado['titular'] ?? 0,
                        $encabezado['suplente'] ?? 0
                    ]);
                    $informeId = $db->lastInsertId();
                }

                // Insertar pacientes
                $stmt = $db->prepare("
                    INSERT INTO pacientes (
                        informe_id, numero_orden, nombre_completo, matricula, edad, sexo, 
                        consulta, tipo_asegurado, num_prescripciones, laboratorio, 
                        rayos_x, transferencias, otros, patologia, diagnostico
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");

                foreach ($rows as $index => $paciente) {
                    $stmt->execute([
                        $informeId,
                        $index + 1,
                        $paciente['nombre'] ?? '',
                        $paciente['matricula'] ?? '',
                        $paciente['edad'] ?? null,
                        $paciente['sexo'] ?? '',
                        $paciente['consulta'] ?? '',
                        $paciente['tipoAsegurado'] ?? '',
                        $paciente['prescripciones'] ?? 0,
                        $paciente['laboratorio'] ?? '',
                        isset($paciente['rayosx']) && $paciente['rayosx'] ? 1 : 0,
                        $paciente['transferencias'] ?? '',
                        isset($paciente['otros']) && $paciente['otros'] ? 1 : 0,
                        $paciente['patologia'] ?? '',
                        $paciente['diagnostico'] ?? ''
                    ]);
                }

                $db->commit();

                jsonResponse([
                    'success' => true,
                    'message' => 'Informe guardado correctamente',
                    'informe_id' => $informeId,
                    'total_pacientes' => count($rows)
                ]);

            } catch (Exception $e) {
                $db->rollBack();
                throw $e;
            }
            break;

        // ==================== OBTENER INFORME POR ID O FECHA ====================
        case 'obtenerInforme':
            $informeId = isset($_GET['id']) ? sanitize($_GET['id']) : null;
            $fecha = isset($_GET['fecha']) ? sanitize($_GET['fecha']) : '';

            $informe = null;

            if ($informeId) {
                // Prioridad: Buscar por ID
                $stmt = $db->prepare("SELECT * FROM informes WHERE id = ?");
                $stmt->execute([$informeId]);
                $informe = $stmt->fetch();
            } elseif ($fecha) {
                // Fallback: Buscar por fecha (solo devuelve el primero si hay varios, advertir en frontend)
                // Opcionalmente recibir médico también
                $medico = isset($_GET['medico']) ? sanitize($_GET['medico']) : '';

                if ($medico) {
                    $stmt = $db->prepare("SELECT * FROM informes WHERE fecha = ? AND medico = ?");
                    $stmt->execute([$fecha, $medico]);
                } else {
                    $stmt = $db->prepare("SELECT * FROM informes WHERE fecha = ? LIMIT 1");
                    $stmt->execute([$fecha]);
                }
                $informe = $stmt->fetch();
            }

            if (!$informe) {
                jsonResponse(['success' => false, 'error' => 'Informe no encontrado'], 404);
            }

            // Obtener pacientes
            $stmt = $db->prepare("
                SELECT * FROM pacientes 
                WHERE informe_id = ? 
                ORDER BY numero_orden
            ");
            $stmt->execute([$informe['id']]);
            $pacientes = $stmt->fetchAll();

            // Convertir valores booleanos
            foreach ($pacientes as &$p) {
                $p['rayos_x'] = (bool) $p['rayos_x'];
                $p['otros'] = (bool) $p['otros'];
            }

            jsonResponse([
                'success' => true,
                'encabezado' => [
                    'servicio' => $informe['servicio'],
                    'medico' => $informe['medico'],
                    'horas' => $informe['horas_consulta'],
                    'clave' => $informe['clave'],
                    'enfermera' => $informe['enfermera'],
                    'asegurados' => (bool) $informe['asegurados'],
                    'titular' => (bool) $informe['titular_checkbox'],
                    'suplente' => (bool) $informe['suplente_checkbox']
                ],
                'rows' => $pacientes
            ]);
            break;

        // ==================== OBTENER TODOS LOS INFORMES ====================
        case 'obtenerTodosInformes':
            $stmt = $db->query("
                SELECT 
                    i.id,
                    i.fecha,
                    i.servicio,
                    i.medico,
                    i.horas_consulta,
                    i.clave,
                    i.enfermera,
                    COUNT(p.id) as total_pacientes
                FROM informes i
                LEFT JOIN pacientes p ON i.id = p.informe_id
                GROUP BY i.id
                ORDER BY i.fecha DESC
            ");

            $informes = $stmt->fetchAll();

            jsonResponse([
                'success' => true,
                'informes' => $informes,
                'total' => count($informes)
            ]);
            break;

        // ==================== OBTENER INFORMES POR RANGO DE FECHAS ====================
        case 'obtenerInformesPorRango':
            $fechaInicio = isset($_GET['fecha_inicio']) ? sanitize($_GET['fecha_inicio']) : '';
            $fechaFin = isset($_GET['fecha_fin']) ? sanitize($_GET['fecha_fin']) : '';

            if (!validarFecha($fechaInicio) || !validarFecha($fechaFin)) {
                jsonResponse(['success' => false, 'error' => 'Fechas inválidas'], 400);
            }

            $stmt = $db->prepare("
                SELECT 
                    i.fecha,
                    COUNT(p.id) as total_pacientes,
                    SUM(CASE WHEN p.tipo_asegurado = 'Titular' THEN 1 ELSE 0 END) as titulares,
                    SUM(CASE WHEN p.tipo_asegurado = 'Beneficiario' THEN 1 ELSE 0 END) as beneficiarios,
                    SUM(CASE WHEN p.tipo_asegurado = 'Universitario' THEN 1 ELSE 0 END) as universitarios,
                    SUM(CASE WHEN p.tipo_asegurado = 'Particular' THEN 1 ELSE 0 END) as particulares
                FROM informes i
                LEFT JOIN pacientes p ON i.id = p.informe_id
                WHERE i.fecha BETWEEN ? AND ?
                GROUP BY i.fecha
                ORDER BY i.fecha
            ");
            $stmt->execute([$fechaInicio, $fechaFin]);
            $informes = $stmt->fetchAll();

            jsonResponse([
                'success' => true,
                'informes' => $informes,
                'total' => count($informes)
            ]);
            break;

        // ==================== ELIMINAR INFORME ====================
        case 'eliminarInforme':
            if ($method !== 'DELETE' && $method !== 'POST') {
                jsonResponse(['success' => false, 'error' => 'Método no permitido'], 405);
            }

            // Permitir eliminar por ID (más seguro) o por fecha
            $id = $requestData['id'] ?? null;
            $fecha = $requestData['fecha'] ?? '';

            if ($id) {
                // Si se proporciona ID, eliminar por ID (más seguro y específico)
                $stmt = $db->prepare("DELETE FROM informes WHERE id = ?");
                $stmt->execute([$id]);
            } else {
                // Si no hay ID, se requiere fecha válida
                if (!validarFecha($fecha)) {
                    jsonResponse(['success' => false, 'error' => 'Se requiere ID o fecha válida'], 400);
                }
                // PRECAUCIÓN: Elimina todos los informes de esa fecha
                $stmt = $db->prepare("DELETE FROM informes WHERE fecha = ?");
                $stmt->execute([$fecha]);
            }

            jsonResponse([
                'success' => true,
                'message' => 'Informe eliminado correctamente',
                'filas_afectadas' => $stmt->rowCount()
            ]);
            break;

        // ==================== ESTADÍSTICAS GENERALES ====================
        case 'estadisticas':
            $tipoEstadistica = isset($_GET['tipo']) ? sanitize($_GET['tipo']) : 'general';

            if ($tipoEstadistica === 'general') {
                // Estadísticas generales
                $stmt = $db->query("
                    SELECT 
                        COUNT(DISTINCT i.id) as total_informes,
                        COUNT(p.id) as total_pacientes,
                        SUM(CASE WHEN p.tipo_asegurado = 'Titular' THEN 1 ELSE 0 END) as titulares,
                        SUM(CASE WHEN p.tipo_asegurado = 'Beneficiario' THEN 1 ELSE 0 END) as beneficiarios,
                        SUM(CASE WHEN p.tipo_asegurado = 'Universitario' THEN 1 ELSE 0 END) as universitarios,
                        SUM(CASE WHEN p.tipo_asegurado = 'Particular' THEN 1 ELSE 0 END) as particulares,
                        SUM(CASE WHEN p.sexo = 'M' THEN 1 ELSE 0 END) as masculino,
                        SUM(CASE WHEN p.sexo = 'F' THEN 1 ELSE 0 END) as femenino,
                        AVG(p.edad) as edad_promedio
                    FROM informes i
                    LEFT JOIN pacientes p ON i.id = p.informe_id
                ");
                $estadisticas = $stmt->fetch();

                // Patologías más comunes
                $stmt = $db->query("
                    SELECT patologia, COUNT(*) as total
                    FROM pacientes
                    WHERE patologia IS NOT NULL AND patologia != ''
                    GROUP BY patologia
                    ORDER BY total DESC
                    LIMIT 10
                ");
                $patologias = $stmt->fetchAll();

                jsonResponse([
                    'success' => true,
                    'estadisticas' => $estadisticas,
                    'patologias' => $patologias
                ]);
            }
            break;

        // ==================== EXPORTAR DATOS ====================
        case 'exportar':
            $stmt = $db->query("
                SELECT 
                    i.fecha,
                    p.numero_orden as num,
                    p.nombre_completo,
                    p.matricula,
                    p.edad,
                    p.sexo,
                    p.consulta,
                    p.tipo_asegurado,
                    p.num_prescripciones,
                    p.laboratorio,
                    CASE WHEN p.rayos_x = 1 THEN 'Sí' ELSE 'No' END as rayos_x,
                    p.transferencias,
                    CASE WHEN p.otros = 1 THEN 'Sí' ELSE 'No' END as otros,
                    p.patologia,
                    p.diagnostico,
                    i.servicio,
                    i.medico,
                    i.horas_consulta
                FROM informes i
                LEFT JOIN pacientes p ON i.id = p.informe_id
                ORDER BY i.fecha DESC, p.numero_orden
            ");

            $datos = $stmt->fetchAll();

            jsonResponse([
                'success' => true,
                'datos' => $datos,
                'total' => count($datos)
            ]);
            break;

        // ==================== ACCIÓN NO ENCONTRADA ====================
        default:
            jsonResponse([
                'success' => false,
                'error' => 'Acción no válida',
                'action' => $action
            ], 400);
    }

} catch (PDOException $e) {
    jsonResponse([
        'success' => false,
        'error' => 'Error en la base de datos',
        'message' => APP_DEBUG ? $e->getMessage() : 'Error interno del servidor'
    ], 500);

} catch (Exception $e) {
    jsonResponse([
        'success' => false,
        'error' => 'Error del servidor',
        'message' => APP_DEBUG ? $e->getMessage() : 'Error interno del servidor'
    ], 500);
}
