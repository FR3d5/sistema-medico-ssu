<?php
/**
 * =============================================
 * DIAGNÓSTICO DEL SISTEMA
 * =============================================
 * Este archivo muestra información detallada sobre la configuración
 * del servidor y la conexión a la base de datos
 */

// Configuración de errores
error_reporting(E_ALL);
ini_set('display_errors', 1);

?>
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diagnóstico del Sistema - SSU UNSXX</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 20px auto;
            padding: 20px;
            background: #f5f5f5;
        }

        .section {
            background: white;
            padding: 20px;
            margin-bottom: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        h1 {
            color: #0f4c81;
            border-bottom: 3px solid #0f4c81;
            padding-bottom: 10px;
        }

        h2 {
            color: #2c5f8d;
            margin-top: 0;
        }

        .status-ok {
            color: #28a745;
            font-weight: bold;
        }

        .status-error {
            color: #dc3545;
            font-weight: bold;
        }

        .status-warning {
            color: #ffc107;
            font-weight: bold;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th,
        td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background: #0f4c81;
            color: white;
        }

        .code {
            background: #f4f4f4;
            padding: 10px;
            border-left: 3px solid #0f4c81;
            font-family: monospace;
            overflow-x: auto;
        }

        .error-box {
            background: #ffebee;
            border-left: 4px solid #dc3545;
            padding: 15px;
            margin: 10px 0;
        }

        .success-box {
            background: #e8f5e9;
            border-left: 4px solid #28a745;
            padding: 15px;
            margin: 10px 0;
        }
    </style>
</head>

<body>
    <h1>🔍 Diagnóstico del Sistema - SSU UNSXX</h1>

    <?php
    // ========== INFORMACIÓN DEL SERVIDOR ==========
    ?>
    <div class="section">
        <h2>📡 Información del Servidor</h2>
        <table>
            <tr>
                <th>Parámetro</th>
                <th>Valor</th>
            </tr>
            <tr>
                <td><strong>IP del Servidor (SERVER_ADDR)</strong></td>
                <td class="code">
                    <?php echo $_SERVER['SERVER_ADDR'] ?? 'No disponible'; ?>
                </td>
            </tr>
            <tr>
                <td><strong>Nombre del Servidor (SERVER_NAME)</strong></td>
                <td class="code">
                    <?php echo $_SERVER['SERVER_NAME'] ?? 'No disponible'; ?>
                </td>
            </tr>
            <tr>
                <td><strong>IP del Cliente (REMOTE_ADDR)</strong></td>
                <td class="code">
                    <?php echo $_SERVER['REMOTE_ADDR'] ?? 'No disponible'; ?>
                </td>
            </tr>
            <tr>
                <td><strong>Puerto del Servidor</strong></td>
                <td class="code">
                    <?php echo $_SERVER['SERVER_PORT'] ?? 'No disponible'; ?>
                </td>
            </tr>
            <tr>
                <td><strong>Versión de PHP</strong></td>
                <td class="code">
                    <?php echo phpversion(); ?>
                </td>
            </tr>
            <tr>
                <td><strong>Directorio Raíz</strong></td>
                <td class="code">
                    <?php echo $_SERVER['DOCUMENT_ROOT'] ?? 'No disponible'; ?>
                </td>
            </tr>
        </table>
    </div>

    <?php
    // ========== CONFIGURACIÓN DE PHP ==========
    ?>
    <div class="section">
        <h2>⚙️ Configuración de PHP</h2>
        <table>
            <tr>
                <th>Parámetro</th>
                <th>Valor</th>
            </tr>
            <tr>
                <td><strong>display_errors</strong></td>
                <td class="code">
                    <?php echo ini_get('display_errors') ? 'ON' : 'OFF'; ?>
                </td>
            </tr>
            <tr>
                <td><strong>error_reporting</strong></td>
                <td class="code">
                    <?php echo error_reporting(); ?>
                </td>
            </tr>
            <tr>
                <td><strong>memory_limit</strong></td>
                <td class="code">
                    <?php echo ini_get('memory_limit'); ?>
                </td>
            </tr>
            <tr>
                <td><strong>max_execution_time</strong></td>
                <td class="code">
                    <?php echo ini_get('max_execution_time'); ?> segundos
                </td>
            </tr>
            <tr>
                <td><strong>PDO MySQL Disponible</strong></td>
                <td class="code <?php echo extension_loaded('pdo_mysql') ? 'status-ok' : 'status-error'; ?>">
                    <?php echo extension_loaded('pdo_mysql') ? '✅ SÍ' : '❌ NO'; ?>
                </td>
            </tr>
        </table>
    </div>

    <?php
    // ========== ARCHIVOS DEL SISTEMA ==========
    ?>
    <div class="section">
        <h2>📁 Archivos del Sistema</h2>
        <table>
            <tr>
                <th>Archivo</th>
                <th>Estado</th>
            </tr>
            <?php
            $archivos = [
                'config.php',
                'api.php',
                '../SSU-UNSXX INFORME MEDICO-V2.html'
            ];

            foreach ($archivos as $archivo) {
                $existe = file_exists($archivo);
                $ruta_completa = realpath($archivo);
                echo "<tr>";
                echo "<td><strong>" . htmlspecialchars($archivo) . "</strong><br>";
                if ($ruta_completa) {
                    echo "<small class='code'>" . htmlspecialchars($ruta_completa) . "</small>";
                }
                echo "</td>";
                echo "<td class='" . ($existe ? 'status-ok' : 'status-error') . "'>";
                echo $existe ? '✅ Existe' : '❌ No encontrado';
                echo "</td>";
                echo "</tr>";
            }
            ?>
        </table>
    </div>

    <?php
    // ========== CONFIGURACIÓN DE BASE DE DATOS ==========
    ?>
    <div class="section">
        <h2>🗄️ Configuración de Base de Datos</h2>

        <?php
        if (file_exists('config.php')) {
            require_once 'config.php';

            echo '<table>';
            echo '<tr><th>Parámetro</th><th>Valor</th></tr>';
            echo '<tr><td><strong>DB_HOST</strong></td><td class="code">' . DB_HOST . '</td></tr>';
            echo '<tr><td><strong>DB_PORT</strong></td><td class="code">' . DB_PORT . '</td></tr>';
            echo '<tr><td><strong>DB_NAME</strong></td><td class="code">' . DB_NAME . '</td></tr>';
            echo '<tr><td><strong>DB_USER</strong></td><td class="code">' . DB_USER . '</td></tr>';
            echo '<tr><td><strong>DB_PASS</strong></td><td class="code">' . (empty(DB_PASS) ? '(vacía)' : '***') . '</td></tr>';
            echo '<tr><td><strong>DB_CHARSET</strong></td><td class="code">' . DB_CHARSET . '</td></tr>';
            echo '</table>';
        } else {
            echo '<div class="error-box">❌ No se encontró el archivo config.php</div>';
        }
        ?>
    </div>

    <?php
    // ========== PRUEBA DE CONEXIÓN ==========
    ?>
    <div class="section">
        <h2>🔌 Prueba de Conexión a la Base de Datos</h2>

        <?php
        if (file_exists('config.php')) {
            try {
                // Intentar conectar
                $db = getDB();

                echo '<div class="success-box">';
                echo '<strong>✅ ¡CONEXIÓN EXITOSA!</strong><br>';
                echo 'Se estableció correctamente la conexión con la base de datos.';
                echo '</div>';

                // Probar tablas
                echo '<h3>Tablas en la Base de Datos:</h3>';
                $stmt = $db->query("SHOW TABLES");
                $tablas = $stmt->fetchAll(PDO::FETCH_COLUMN);

                if (count($tablas) > 0) {
                    echo '<table>';
                    echo '<tr><th>Tabla</th><th>Número de Registros</th></tr>';

                    foreach ($tablas as $tabla) {
                        try {
                            $stmt = $db->query("SELECT COUNT(*) as total FROM `$tabla`");
                            $count = $stmt->fetch(PDO::FETCH_ASSOC);
                            echo '<tr>';
                            echo '<td><strong>' . htmlspecialchars($tabla) . '</strong></td>';
                            echo '<td class="code">' . number_format($count['total']) . ' registros</td>';
                            echo '</tr>';
                        } catch (Exception $e) {
                            echo '<tr>';
                            echo '<td><strong>' . htmlspecialchars($tabla) . '</strong></td>';
                            echo '<td class="status-error">Error al contar</td>';
                            echo '</tr>';
                        }
                    }
                    echo '</table>';
                } else {
                    echo '<div class="error-box">⚠️ La base de datos existe pero no tiene tablas. Necesitas ejecutar el script SQL de instalación.</div>';
                }

                // Verificar estructura de informes
                echo '<h3>Estructura de la Tabla "informes":</h3>';
                try {
                    $stmt = $db->query("DESCRIBE informes");
                    $columnas = $stmt->fetchAll(PDO::FETCH_ASSOC);

                    echo '<table>';
                    echo '<tr><th>Campo</th><th>Tipo</th><th>Nulo</th><th>Clave</th></tr>';
                    foreach ($columnas as $col) {
                        echo '<tr>';
                        echo '<td><strong>' . htmlspecialchars($col['Field']) . '</strong></td>';
                        echo '<td class="code">' . htmlspecialchars($col['Type']) . '</td>';
                        echo '<td>' . htmlspecialchars($col['Null']) . '</td>';
                        echo '<td>' . htmlspecialchars($col['Key']) . '</td>';
                        echo '</tr>';
                    }
                    echo '</table>';
                } catch (Exception $e) {
                    echo '<div class="error-box">❌ No existe la tabla "informes": ' . htmlspecialchars($e->getMessage()) . '</div>';
                }

            } catch (PDOException $e) {
                echo '<div class="error-box">';
                echo '<strong>❌ ERROR DE CONEXIÓN</strong><br><br>';
                echo '<strong>Mensaje:</strong> ' . htmlspecialchars($e->getMessage()) . '<br>';
                echo '<strong>Código:</strong> ' . $e->getCode() . '<br><br>';

                echo '<strong>Posibles causas:</strong><br>';
                echo '<ul>';
                echo '<li>El servidor MySQL no está corriendo</li>';
                echo '<li>El host configurado (' . DB_HOST . ') no es correcto</li>';
                echo '<li>La base de datos "' . DB_NAME . '" no existe</li>';
                echo '<li>Las credenciales son incorrectas</li>';
                echo '<li>El firewall está bloqueando la conexión</li>';
                echo '</ul>';

                echo '<strong>Soluciones:</strong><br>';
                echo '<ul>';
                echo '<li>Si la base de datos está en esta máquina, usa: <code>DB_HOST = \'localhost\'</code></li>';
                echo '<li>Si la base de datos está en otro servidor, usa la IP: <code>DB_HOST = \'192.168.1.X\'</code></li>';
                echo '<li>Verifica que XAMPP esté corriendo y MySQL esté activo</li>';
                echo '<li>Ejecuta el script SQL para crear la base de datos si no existe</li>';
                echo '</ul>';
                echo '</div>';
            }
        }
        ?>
    </div>

    <?php
    // ========== PRUEBA DE API ==========
    ?>
    <div class="section">
        <h2>🔧 Prueba de API</h2>
        <p>Prueba la API directamente desde aquí:</p>

        <div>
            <button onclick="probarAPI()"
                style="padding: 10px 20px; background: #0f4c81; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">
                🧪 Probar API - Obtener Todos los Informes
            </button>
        </div>

        <div id="resultadoAPI" style="margin-top: 20px;"></div>

        <script>
            async function probarAPI() {
                const resultado = document.getElementById('resultadoAPI');
                resultado.innerHTML = '<div style="padding: 10px; background: #f0f0f0;">⏳ Consultando API...</div>';

                try {
                    const response = await fetch('api.php?action=obtenerTodosInformes');
                    const data = await response.json();

                    if (response.ok && data.success) {
                        resultado.innerHTML = `
                            <div class="success-box">
                                <strong>✅ API FUNCIONANDO CORRECTAMENTE</strong><br>
                                Total de informes: ${data.total}<br><br>
                                <strong>Respuesta completa:</strong>
                                <pre class="code">${JSON.stringify(data, null, 2)}</pre>
                            </div>
                        `;
                    } else {
                        resultado.innerHTML = `
                            <div class="error-box">
                                <strong>⚠️ API respondió con error</strong><br>
                                ${data.error || 'Error desconocido'}<br><br>
                                <pre class="code">${JSON.stringify(data, null, 2)}</pre>
                            </div>
                        `;
                    }
                } catch (error) {
                    resultado.innerHTML = `
                        <div class="error-box">
                            <strong>❌ ERROR AL LLAMAR A LA API</strong><br>
                            ${error.message}<br><br>
                            Esto significa que la API no está respondiendo. Verifica que:
                            <ul>
                                <li>El archivo api.php existe</li>
                                <li>PHP está configurado correctamente</li>
                                <li>No hay errores de sintaxis en config.php o api.php</li>
                            </ul>
                        </div>
                    `;
                }
            }
        </script>
    </div>

    <div class="section">
        <h2>📝 Instrucciones</h2>
        <ol>
            <li><strong>Si ves "ERROR DE CONEXIÓN"</strong>: Edita el archivo <code>config.php</code> y cambia
                <code>DB_HOST</code> a la IP correcta del servidor de base de datos.</li>
            <li><strong>Si la base de datos no tiene tablas</strong>: Ejecuta el script SQL de instalación en
                phpMyAdmin.</li>
            <li><strong>Si todo está OK</strong>: El sistema debería funcionar correctamente.</li>
        </ol>

        <p><strong>Para cambiar el servidor de base de datos:</strong></p>
        <div class="code">
            // En config.php, cambia esta línea:<br>
            define('DB_HOST', 'localhost'); // ← Cambia 'localhost' por la IP del servidor<br>
            <br>
            // Ejemplos:<br>
            define('DB_HOST', '192.168.1.11'); // Si la BD está en .11<br>
            define('DB_HOST', '192.168.1.12'); // Si la BD está en .12<br>
            define('DB_HOST', 'localhost'); // Si la BD está en esta misma máquina
        </div>
    </div>

</body>

</html>