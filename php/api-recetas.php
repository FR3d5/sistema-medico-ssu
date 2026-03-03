<?php
/**
 * API para el sistema de Recetas Médicas
 * SSU UNSXX
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar preflight CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'conexion.php';

// La variable $db ya viene inicializada desde conexion.php
$pdo = $db;

// Determinar acción
$action = '';
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $action = $_GET['action'] ?? 'listar';
} else if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? '';
}

// Ejecutar acción
switch ($action) {
    case 'listar':
        listarRecetas($pdo);
        break;
    case 'guardar':
        guardarReceta($pdo, $input['receta']);
        break;
    case 'obtener':
        obtenerReceta($pdo, $_GET['id'] ?? $input['id'] ?? 0);
        break;
    case 'eliminar':
        eliminarReceta($pdo, $input['id']);
        break;
    case 'ultimo_numero':
        obtenerUltimoNumero($pdo);
        break;
    case 'buscar_medicamento':
        buscarMedicamento($pdo, $_GET['q'] ?? '');
        break;
    default:
        responderError('Acción no válida');
}


/**
 * Crear tablas si no existen
 */
/**
 * Buscar medicamentos en el catálogo
 */
function buscarMedicamento($pdo, $query)
{
    try {
        $stmt = $pdo->prepare("SELECT * FROM medicamentos WHERE nombre LIKE ? AND activo = 1 LIMIT 10");
        $stmt->execute(['%' . $query . '%']);
        $medicamentos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        responderExito(['medicamentos' => $medicamentos]);
    } catch (PDOException $e) {
        responderError('Error al buscar medicamentos: ' . $e->getMessage());
    }
}

/**
 * Listar todas las recetas (Versión de Alta Compatibilidad)
 */
function listarRecetas($pdo)
{
    try {
        // 1. Obtener las cabeceras de las recetas
        $stmt = $pdo->query("SELECT * FROM recetas ORDER BY fecha_emision DESC LIMIT 100");
        $recetas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if (empty($recetas)) {
            responderExito(['recetas' => []]);
            return;
        }

        // 2. Obtener los IDs para buscar sus medicamentos
        $ids = array_column($recetas, 'id');
        $inQuery = implode(',', array_fill(0, count($ids), '?'));

        // 3. Obtener todos los medicamentos para estas recetas en una sola consulta
        $stmtMed = $pdo->prepare("SELECT * FROM receta_medicamentos WHERE receta_id IN ($inQuery)");
        $stmtMed->execute($ids);
        $todosMedicamentos = $stmtMed->fetchAll(PDO::FETCH_ASSOC);

        // 4. Agrupar medicamentos por receta_id
        $medsAgrupados = [];
        foreach ($todosMedicamentos as $med) {
            $medsAgrupados[$med['receta_id']][] = [
                'nombre' => $med['nombre'],
                'cantidad' => $med['cantidad'],
                'indicacion' => $med['indicacion'],
                'via' => $med['via']
            ];
        }

        // 5. Unir medicamentos con sus respectivas recetas
        foreach ($recetas as &$receta) {
            $receta['medicamentos'] = isset($medsAgrupados[$receta['id']]) ? $medsAgrupados[$receta['id']] : [];
        }

        responderExito(['recetas' => $recetas]);

    } catch (PDOException $e) {
        responderError('Error al listar recetas: ' . $e->getMessage());
    }
}


/**
 * Guardar una receta
 */
function guardarReceta($pdo, $receta)
{
    if (!$receta) {
        responderError('Datos de receta no válidos');
        return;
    }

    try {
        $pdo->beginTransaction();

        // Insertar receta
        $stmt = $pdo->prepare("
            INSERT INTO recetas (numero, fecha_emision, fecha_consulta, paciente, interno, matricula, tipo_paciente, procedimiento, medico)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        $stmt->execute([
            $receta['numero'],
            date('Y-m-d H:i:s', strtotime($receta['fecha_emision'])),
            $receta['fecha_consulta'],
            $receta['paciente'],
            $receta['interno'] ?? '',
            $receta['matricula'] ?? '',
            $receta['tipo_paciente'],
            $receta['procedimiento'],
            $receta['medico'] ?? ''
        ]);

        $recetaId = $pdo->lastInsertId();

        // Insertar medicamentos
        if (!empty($receta['medicamentos'])) {
            $stmtMed = $pdo->prepare("
                INSERT INTO receta_medicamentos (receta_id, nombre, cantidad, indicacion, via)
                VALUES (?, ?, ?, ?, ?)
            ");

            foreach ($receta['medicamentos'] as $med) {
                $stmtMed->execute([
                    $recetaId,
                    $med['nombre'],
                    $med['cantidad'] ?? 1,
                    $med['indicacion'] ?? '',
                    $med['via'] ?? 'ORAL'
                ]);
            }
        }

        $pdo->commit();
        responderExito(['id' => $recetaId, 'message' => 'Receta guardada correctamente']);

    } catch (PDOException $e) {
        $pdo->rollBack();
        responderError('Error al guardar receta: ' . $e->getMessage());
    }
}

/**
 * Obtener una receta por ID
 */
function obtenerReceta($pdo, $id)
{
    try {
        $stmt = $pdo->prepare("SELECT * FROM recetas WHERE id = ?");
        $stmt->execute([$id]);
        $receta = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$receta) {
            responderError('Receta no encontrada');
            return;
        }

        // Obtener medicamentos
        $stmtMed = $pdo->prepare("SELECT nombre, cantidad, indicacion, via FROM receta_medicamentos WHERE receta_id = ?");
        $stmtMed->execute([$id]);
        $receta['medicamentos'] = $stmtMed->fetchAll(PDO::FETCH_ASSOC);

        responderExito(['receta' => $receta]);

    } catch (PDOException $e) {
        responderError('Error al obtener receta: ' . $e->getMessage());
    }
}

/**
 * Eliminar una receta
 */
function eliminarReceta($pdo, $id)
{
    try {
        $stmt = $pdo->prepare("DELETE FROM recetas WHERE id = ? OR numero = ?");
        $stmt->execute([$id, $id]);

        if ($stmt->rowCount() > 0) {
            responderExito(['message' => 'Receta eliminada']);
        } else {
            responderError('Receta no encontrada');
        }

    } catch (PDOException $e) {
        responderError('Error al eliminar receta: ' . $e->getMessage());
    }
}

/**
 * Obtener último número de receta
 */
function obtenerUltimoNumero($pdo)
{
    try {
        $stmt = $pdo->query("SELECT MAX(numero) as ultimo FROM recetas");
        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        $ultimo = $result['ultimo'] ?? 0;
        responderExito(['numero' => (int) $ultimo]);

    } catch (PDOException $e) {
        responderExito(['numero' => 0]); // Valor por defecto si hay error
    }
}

/**
 * Responder con éxito
 */
function responderExito($data)
{
    echo json_encode(array_merge(['success' => true], $data), JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Responder con error
 */
function responderError($mensaje)
{
    echo json_encode(['success' => false, 'message' => $mensaje], JSON_UNESCAPED_UNICODE);
    exit;
}
?>