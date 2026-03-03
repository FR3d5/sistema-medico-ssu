<?php
/**
 * =============================================
 * CONEXIÓN A LA BASE DE DATOS
 * SSU-UNSXX Universidad Nacional "Siglo XX"
 * =============================================
 */

require_once 'config.php';

/**
 * Esta función establece y retorna la conexión PDO.
 * Utiliza la configuración centralizada en config.php.
 */
function conectarDB()
{
    try {
        $pdo = getDB();
        return $pdo;
    } catch (Exception $e) {
        // En caso de error, devolvemos un JSON informando el problema
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => false,
            'message' => 'Error de conexión: ' . $e->getMessage()
        ]);
        exit;
    }
}

// Inicializamos la conexión para que esté lista si este archivo se incluye
$db = conectarDB();
?>