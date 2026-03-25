<?php
session_start();

require_once 'config/Database.php';
require_once 'core/Response.php';

require_once 'controllers/AuthController.php';
require_once 'controllers/LovedOneController.php';
require_once 'controllers/UpdateController.php';

// Parse the action from the GET parameter in the legacy way, or using path query
$routeStr = $_GET['route'] ?? '';

// Fix for cached frontend requests sending nested query parameters e.g. "?route=updates/activities?loved_one_id=1"
if (strpos($routeStr, '?') !== false) {
    $qParts = explode('?', $routeStr, 2);
    $routeStr = $qParts[0];
    if (isset($qParts[1])) {
        parse_str($qParts[1], $queryVars);
        $_GET = array_merge($_GET, $queryVars);
    }
}

if (empty($routeStr)) {
    Response::error("API endpoint not found", 404);
}

// Ensure error reporting is neat for API responses
ini_set('display_errors', 0);
ini_set('display_startup_errors', 0);
error_reporting(E_ALL);

$parts = explode('/', trim($routeStr, '/'));
$controllerName = $parts[0] ?? '';
$actionName = $parts[1] ?? '';

$db = new Database();
$pdo = $db->getConnection();

$controller = null;

if ($controllerName === 'auth') {
    $controller = new AuthController($pdo);
} elseif ($controllerName === 'loved_ones') {
    $controller = new LovedOneController($pdo);
} elseif ($controllerName === 'updates') {
    $controller = new UpdateController($pdo);
} else {
    Response::error("Unknown controller", 404);
}

if (!method_exists($controller, $actionName)) {
    Response::error("Unknown action", 404);
}

// Parse request body if POST
$data = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    if (!empty($input)) {
        $data = json_decode($input, true);
        if ($data === null) {
            Response::error("Invalid JSON data", 400);
        }
    }
}

// Dispatch
$controller->$actionName($data);
