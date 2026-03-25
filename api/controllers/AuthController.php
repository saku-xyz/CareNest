<?php
class AuthController
{
    private $pdo;

    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }

    public function register($data)
    {
        $name = $data['name'] ?? '';
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';

        if (!$name || !$email || !$password) {
            Response::error('Missing fields', 400);
        }

        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            Response::error('Email already registered', 400);
        }

        $fStmt = $this->pdo->prepare("INSERT INTO families (name) VALUES (?)");
        $fStmt->execute([$name . "'s Family"]);
        $familyId = $this->pdo->lastInsertId();

        $hashed = password_hash($password, PASSWORD_DEFAULT);
        $uStmt = $this->pdo->prepare("INSERT INTO users (family_id, name, email, password, role) VALUES (?, ?, ?, ?, 'Admin')");
        $uStmt->execute([$familyId, $name, $email, $hashed]);
        $userId = $this->pdo->lastInsertId();

        $_SESSION['user_id'] = $userId;
        $_SESSION['family_id'] = $familyId;
        $_SESSION['role'] = 'Admin';

        Response::json(['success' => true, 'message' => 'Registered successfully']);
    }

    public function login($data)
    {
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';

        $stmt = $this->pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['family_id'] = $user['family_id'];
            $_SESSION['role'] = $user['role'];
            Response::json([
                'success' => true,
                'user' => [
                    'id' => $user['id'],
                    'name' => $user['name']
                ]
            ]);
        } else {
            Response::error('Invalid email or password', 401);
        }
    }

    public function logout()
    {
        session_destroy();
        Response::json(['success' => true]);
    }

    public function me()
    {
        if (isset($_SESSION['user_id'])) {
            $stmt = $this->pdo->prepare("SELECT id, name, email, role, family_id FROM users WHERE id = ?");
            $stmt->execute([$_SESSION['user_id']]);
            Response::json(['user' => $stmt->fetch(PDO::FETCH_ASSOC)]);
        } else {
            Response::json(['user' => null]);
        }
    }
}
