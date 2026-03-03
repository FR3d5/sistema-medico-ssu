<?php
/**
 * Script de diagnóstico para verificar los reportes
 */

require_once 'php/config.php';

try {
    $db = getDB();

    echo "<h2>Diagnóstico del Sistema de Reportes</h2>\n";
    echo "<hr>\n";

    // 1. Verificar conexión a la base de datos
    echo "<h3>✅ Conexión a la base de datos: OK</h3>\n";
    echo "<p>Base de datos: " . DB_NAME . "</p>\n";
    echo "<p>Host: " . DB_HOST . "</p>\n";

    // 2. Contar informes
    $stmt = $db->query("SELECT COUNT(*) as total FROM informes");
    $result = $stmt->fetch();
    echo "<h3>📊 Total de Informes en la Base de Datos: " . $result['total'] . "</h3>\n";

    // 3. Listar todos los informes
    $stmt = $db->query("
        SELECT 
            i.id,
            i.fecha,
            i.servicio,
            i.medico,
            i.clave,
            COUNT(p.id) as total_pacientes,
            i.fecha_creacion
        FROM informes i
        LEFT JOIN pacientes p ON i.id = p.informe_id
        GROUP BY i.id
        ORDER BY i.fecha DESC
        LIMIT 20
    ");

    $informes = $stmt->fetchAll();

    echo "<h3>📋 Últimos 20 Informes:</h3>\n";

    if (count($informes) > 0) {
        echo "<table border='1' cellpadding='10' cellspacing='0' style='border-collapse: collapse; width: 100%;'>\n";
        echo "<tr style='background: #0f4c81; color: white;'>";
        echo "<th>ID</th><th>Fecha</th><th>Médico</th><th>Clave</th><th>Servicio</th><th>Total Pacientes</th><th>Fecha Creación</th>";
        echo "</tr>\n";

        foreach ($informes as $inf) {
            echo "<tr>";
            echo "<td>" . $inf['id'] . "</td>";
            echo "<td>" . $inf['fecha'] . "</td>";
            echo "<td>" . htmlspecialchars($inf['medico']) . "</td>";
            echo "<td>" . htmlspecialchars($inf['clave']) . "</td>";
            echo "<td>" . htmlspecialchars($inf['servicio']) . "</td>";
            echo "<td>" . $inf['total_pacientes'] . "</td>";
            echo "<td>" . $inf['fecha_creacion'] . "</td>";
            echo "</tr>\n";
        }

        echo "</table>\n";
    } else {
        echo "<p style='color: red; font-weight: bold;'>❌ NO HAY INFORMES EN LA BASE DE DATOS</p>\n";
        echo "<p>Esto explica por qué no se están generando reportes.</p>\n";
    }

    // 4. Verificar si la API funciona
    echo "<h3>🔧 Prueba de API:</h3>\n";
    echo "<p><a href='php/api.php?action=obtenerTodosInformes' target='_blank'>Prueba: php/api.php?action=obtenerTodosInformes</a></p>\n";

    // 5. Verificar estructura de tablas
    echo "<h3>📐 Estructura de Tablas:</h3>\n";

    $stmt = $db->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);

    echo "<p>Tablas en la base de datos: <strong>" . implode(", ", $tables) . "</strong></p>\n";

} catch (Exception $e) {
    echo "<h3 style='color: red;'>❌ ERROR:</h3>\n";
    echo "<p>" . htmlspecialchars($e->getMessage()) . "</p>\n";
}
?>