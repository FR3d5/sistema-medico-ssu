<?php
/**
 * =============================================
 * ARCHIVO DE CONFIGURACIÓN DE BASE DE DATOS
 * Sistema de Informes Médicos SSU-UNSXX
 * =============================================
 */

// Configuración de la base de datos
define('DB_HOST', 'localhost');        // Servidor (normalmente localhost en XAMPP)
define('DB_PORT', '3306');             // Puerto de MySQL (por defecto 3306)
define('DB_NAME', 'informes_medicos'); // Nombre de la base de datos
define('DB_USER', 'root');             // Usuario de MySQL (por defecto 'root' en XAMPP)
define('DB_PASS', '');                 // Contraseña (vacía por defecto en XAMPP)
define('DB_CHARSET', 'utf8mb4');       // Codificación de caracteres

// Configuración de la aplicación
define('APP_TIMEZONE', 'America/La_Paz');  // Zona horaria de Bolivia
define('APP_DEBUG', true);                  // Modo debug (cambiar a false en producción)

// Configurar zona horaria
date_default_timezone_set(APP_TIMEZONE);

// Configurar manejo de errores
if (APP_DEBUG) {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
} else {
    error_reporting(0);
    ini_set('display_errors', 0);
}

/**
 * Clase Database - Manejo de conexión a base de datos
 */
class Database {
    private static $instance = null;
    private $connection;
    
    /**
     * Constructor privado (Singleton)
     */
    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES " . DB_CHARSET
            ];
            
            $this->connection = new PDO($dsn, DB_USER, DB_PASS, $options);
            
        } catch (PDOException $e) {
            die(json_encode([
                'success' => false,
                'error' => 'Error de conexión a la base de datos',
                'message' => APP_DEBUG ? $e->getMessage() : 'Error interno del servidor',
                'code' => 'DB_CONNECTION_ERROR'
            ]));
        }
    }
    
    /**
     * Obtener instancia única de la base de datos
     */
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    /**
     * Obtener conexión PDO
     */
    public function getConnection() {
        return $this->connection;
    }
    
    /**
     * Prevenir clonación
     */
    private function __clone() {}
    
    /**
     * Prevenir deserialización
     */
    public function __wakeup() {
        throw new Exception("No se puede deserializar un singleton");
    }
}

/**
 * Función auxiliar para obtener la conexión
 */
function getDB() {
    return Database::getInstance()->getConnection();
}

/**
 * Función para responder JSON
 */
function jsonResponse($data, $httpCode = 200) {
    http_response_code($httpCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Función para sanitizar datos de entrada
 */
function sanitize($data) {
    if (is_array($data)) {
        return array_map('sanitize', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}

/**
 * Función para validar fecha
 */
function validarFecha($fecha) {
    $d = DateTime::createFromFormat('Y-m-d', $fecha);
    return $d && $d->format('Y-m-d') === $fecha;
}

// Configurar headers CORS (si es necesario)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Manejar solicitudes OPTIONS (preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}
