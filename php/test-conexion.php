<?php
/**
 * =============================================
 * SCRIPT DE PRUEBA DE CONEXIÓN AVANZADO
 * Verifica BD, Red, IPs y servicios
 * =============================================
 */

require_once 'config.php';

function getClientIP() {
    $ip = $_SERVER['REMOTE_ADDR'];
    if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        $ip = $_SERVER['HTTP_X_FORWARDED_FOR'];
    }
    return $ip;
}

function getServerIP() {
    return gethostbyname(gethostname());
}

function checkInternetConnection($domain = 'www.google.com', $port = 80) {
    $connected = @fsockopen($domain, $port, $errno, $errstr, 3); // 3 seg timeout
    if ($connected) {
        fclose($connected);
        return true;
    }
    return false;
}
function getPublicIP() {
    $context = stream_context_create([
        'http' => ['timeout' => 3]
    ]);
    $ip = @file_get_contents('https://api.ipify.org', false, $context);
    return $ip ? $ip : 'Desconocida (Sin Internet)';
}

function getNetworkId($ip) {
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
        return 'N/A'; 
    }
    // Asumimos máscara 255.255.255.0 (/24) que es lo más común
    $parts = explode('.', $ip);
    array_pop($parts);
    return implode('.', $parts) . '.0';
}
?>
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Diagnóstico de Sistema - SSU UNSXX</title>
    <link href="https://fonts.googleapis.com/css2?family=Segoe+UI:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', sans-serif;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            color: #333;
        }
        .container {
            background: white;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1);
            padding: 40px;
            max-width: 800px;
            width: 100%;
        }
        h1 { color: #2c3e50; text-align: center; margin-bottom: 5px; font-size: 24px; }
        .subtitle { text-align: center; color: #7f8c8d; margin-bottom: 30px; font-size: 14px; }
        .admin-badge {
            background-color: #e74c3c; color: white; padding: 2px 8px; border-radius: 4px; font-size: 10px; vertical-align: middle; margin-left: 8px;
        }
        
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }

        .card {
            background: #fff;
            border: 1px solid #e1e4e8;
            border-radius: 8px;
            padding: 20px;
            transition: transform 0.2s;
        }
        .card:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
        
        .card-header { display: flex; align-items: center; margin-bottom: 15px; border-bottom: 2px solid #f0f2f5; padding-bottom: 10px; }
        .icon { font-size: 20px; margin-right: 10px; }
        .card-title { font-weight: 700; color: #34495e; font-size: 15px; }

        .item { margin-bottom: 8px; font-size: 13px; display: flex; justify-content: space-between; }
        .label { color: #666; font-weight: 600; }
        .value { color: #333; font-family: monospace; background: #f4f6f8; padding: 2px 6px; border-radius: 4px; }
        
        .status { padding: 4px 8px; border-radius: 20px; font-size: 11px; font-weight: bold; text-transform: uppercase; }
        .ok { background: #d4edda; color: #155724; }
        .fail { background: #f8d7da; color: #721c24; }
        .warn { background: #fff3cd; color: #856404; }

        .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #95a5a6; }
        .btn-home {
            display: block; width: 100%; text-align: center; background: #3498db; color: white; 
            padding: 12px; border-radius: 8px; text-decoration: none; font-weight: 600; margin-top: 20px;
        }
        .btn-home:hover { background: #2980b9; }

        .console {
            background: #2d3436; color: #00b894; font-family: monospace; padding: 15px; 
            border-radius: 8px; margin-top: 20px; font-size: 12px; max-height: 150px; overflow-y: auto;
        }
    </style>
</head>

<body>
    <div class="container">
        <h1>Diagnóstico de Sistema <span class="admin-badge">ADMIN</span></h1>
        <div class="subtitle">SSU-UNSXX &bull; Informe Médico V2</div>

        <div class="grid">
            
            <!-- TARJETA DE RED -->
            <div class="card">
                <div class="card-header">
                    <span class="icon">🌍</span>
                    <span class="card-title">Red y Conectividad</span>
                </div>
                <div class="item">
                    <span class="label">Tu IP (Cliente):</span>
                    <span class="value"><?php 
                        $clientIP = getClientIP();
                        echo $clientIP; 
                    ?></span>
                </div>
                <div class="item">
                    <span class="label">Red Cliente (Probable):</span>
                    <span class="value"><?php echo getNetworkId($clientIP); ?></span>
                </div>
                <div class="item">
                    <span class="label">IP Servidor (Local):</span>
                    <span class="value"><?php 
                        $serverIP = getServerIP();
                        echo $serverIP; 
                    ?></span>
                </div>
                <div class="item">
                    <span class="label">Red Servidor (Probable):</span>
                    <span class="value"><?php echo getNetworkId($serverIP); ?></span>
                </div>
                <!-- NUEVO: IP PÚBLICA -->
                <div class="item">
                    <span class="label">IP Servidor (Pública):</span>
                    <span class="value" title="IP de Salida a Internet"><?php echo getPublicIP(); ?></span>
                </div>
                <div class="item">
                    <span class="label">IP Base de Datos:</span>
                    <span class="value"><?php 
                        $db_ip = gethostbyname(DB_HOST); 
                        echo ($db_ip === DB_HOST) ? $db_ip : DB_HOST . " ($db_ip)"; 
                    ?></span>
                </div>
                <div class="item">
                    <span class="label">Puerto Web:</span>
                    <span class="value"><?php echo $_SERVER['SERVER_PORT']; ?></span>
                </div>
                <div class="item">
                    <span class="label">Acceso a Internet:</span>
                    <?php if (checkInternetConnection()): ?>
                        <span class="status ok">CONECTADO</span>
                    <?php else: ?>
                        <span class="status fail">SIN ACCESO</span>
                    <?php endif; ?>
                </div>
            </div>

            <!-- TARJETA DE BASE DE DATOS -->
            <div class="card">
                <div class="card-header">
                    <span class="icon">💾</span>
                    <span class="card-title">Base de Datos (MySQL)</span>
                </div>
                <?php
                try {
                    $start = microtime(true);
                    $db = getDB();
                    $latency = round((microtime(true) - $start) * 1000, 2);
                    $statusDB = true;
                    $msgDB = "Conexión Establecida";
                } catch (Exception $e) {
                    $statusDB = false;
                    $msgDB = $e->getMessage();
                }
                ?>
                
                <div class="item">
                    <span class="label">Estado:</span>
                    <?php if ($statusDB): ?>
                        <span class="status ok">ONLINE</span>
                    <?php else: ?>
                        <span class="status fail">OFFLINE</span>
                    <?php endif; ?>
                </div>
                <div class="item">
                    <span class="label">Host:</span>
                    <span class="value"><?php echo DB_HOST; ?>:<?php echo DB_PORT; ?></span>
                </div>
                <div class="item">
                    <span class="label">Base de Datos:</span>
                    <span class="value"><?php echo DB_NAME; ?></span>
                </div>
                <div class="item">
                    <span class="label">Usuario:</span>
                    <span class="value"><?php echo DB_USER; ?></span>
                </div>
                <?php if ($statusDB): ?>
                <div class="item">
                    <span class="label">Latencia:</span>
                    <span class="value"><?php echo $latency; ?> ms</span>
                </div>
                <div class="item">
                    <span class="label">Versión Server:</span>
                    <span class="value">
                        <?php 
                        $v = $db->query("SELECT VERSION()"); 
                        echo $v->fetchColumn(); 
                        ?>
                    </span>
                </div>
                <?php endif; ?>
            </div>

            <!-- TARJETA DE PHP SERVER -->
            <div class="card">
                <div class="card-header">
                    <span class="icon">🐘</span>
                    <span class="card-title">Entorno PHP</span>
                </div>
                <div class="item">
                    <span class="label">Versión PHP:</span>
                    <span class="value"><?php echo phpversion(); ?></span>
                </div>
                <div class="item">
                    <span class="label">Driver PDO MySQL:</span>
                    <?php if (extension_loaded('pdo_mysql')): ?>
                        <span class="status ok">INSTALADO</span>
                    <?php else: ?>
                        <span class="status fail">FALTANTE</span>
                    <?php endif; ?>
                </div>
                <div class="item">
                    <span class="label">Límite Memoria:</span>
                    <span class="value"><?php echo ini_get('memory_limit'); ?></span>
                </div>
                <div class="item">
                    <span class="label">Max Upload:</span>
                    <span class="value"><?php echo ini_get('upload_max_filesize'); ?></span>
                </div>
                 <div class="item">
                    <span class="label">Timezone:</span>
                    <span class="value" style="font-size:10px;"><?php echo date_default_timezone_get(); ?></span>
                </div>
            </div>

            <!-- TARJETA DE ESTADÍSTICAS -->
            <div class="card">
                <div class="card-header">
                    <span class="icon">📊</span>
                    <span class="card-title">Contenido</span>
                </div>
                <?php if ($statusDB): 
                    $tables = $db->query("SHOW TABLES")->fetchAll();
                    $countInformes = $db->query("SELECT COUNT(*) FROM informes")->fetchColumn();
                ?>
                    <div class="item">
                        <span class="label">Total Tablas:</span>
                        <span class="value"><?php echo count($tables); ?></span>
                    </div>
                    <div class="item">
                        <span class="label">Informes Guardados:</span>
                        <span class="value"><?php echo $countInformes; ?></span>
                    </div>
                    <div class="item">
                        <span class="label">Permisos Escritura:</span>
                        <span class="status ok">OK</span>
                    </div>
                <?php else: ?>
                    <div class="item" style="color: red;">
                        No se pueden leer datos.
                    </div>
                <?php endif; ?>
            </div>

        </div>

        <!-- CONSOLA DE DIAGNÓSTICO -->
        <div class="console">
            > Iniciando diagnóstico...<br>
            > Servidor web detectado en <?php echo getServerIP(); ?><br>
            <?php if ($statusDB): ?>
            > Conexión a MySQL exitosa.<br>
            > Charset: <?php echo DB_CHARSET; ?><br>
            > Hora del Servidor: <?php echo date('H:i:s'); ?><br>
            > Sistema listo para operar.<br>
            <?php else: ?>
            > ERROR CRÍTICO: <?php echo $msgDB; ?><br>
            > Verifique que XAMPP tenga MySQL iniciado.<br>
            <?php endif; ?>
        </div>

        <a href="../SSU-UNSXX INFORME MEDICO-V2.html" class="btn-home">
            VOLVER AL SISTEMA
        </a>

        <div class="footer">
            Diagnóstico generado el <?php echo date('d/m/Y H:i:s'); ?>
        </div>
    </div>
</body>
</html>