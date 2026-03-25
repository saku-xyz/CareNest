<?php
class LovedOneController
{
    private $pdo;

    public function __construct($pdo)
    {
        $this->pdo = $pdo;
    }

    private function checkAuth()
    {
        if (!isset($_SESSION['user_id'])) {
            Response::error('Unauthorized', 401);
        }
    }

    public function list()
    {
        $this->checkAuth();
        $stmt = $this->pdo->prepare("SELECT * FROM loved_ones WHERE family_id = ? ORDER BY created_at ASC");
        $stmt->execute([$_SESSION['family_id']]);
        Response::json(['loved_ones' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    private function processPhoto(&$data)
    {
        if (!empty($data['photo']) && strpos($data['photo'], 'data:image') === 0) {
            $parts = explode(',', $data['photo']);
            if (count($parts) === 2) {
                $decoded = base64_decode($parts[1]);
                $ext = 'png';
                if (strpos($parts[0], 'jpeg') !== false || strpos($parts[0], 'jpg') !== false) {
                    $ext = 'jpg';
                }
                $filename = 'assets/img/profiles/' . uniqid() . '_' . time() . '.' . $ext;
                // File saved relative to api/index.php
                file_put_contents('../' . $filename, $decoded);
                $data['photo'] = $filename;
            }
        }
    }

    public function add($data)
    {
        $this->checkAuth();
        $this->processPhoto($data);

        $fields = ['name', 'relationship', 'photo', 'dob', 'address', 'gp_details', 'medicare_number', 'insurance', 'conditions', 'allergies', 'medications', 'notes'];
        $insertData = [$_SESSION['family_id']];
        $placeholders = [];
        $columns = [];

        foreach ($fields as $field) {
            if (isset($data[$field])) {
                $columns[] = $field;
                $placeholders[] = '?';
                $insertData[] = $data[$field];
            }
        }

        if (empty($columns) || !in_array('name', $columns)) {
            Response::error('Name is strictly required', 400);
        }

        $colStr = implode(', ', $columns);
        $valStr = implode(', ', $placeholders);

        $stmt = $this->pdo->prepare("INSERT INTO loved_ones (family_id, $colStr) VALUES (?, $valStr)");
        $stmt->execute($insertData);
        Response::json(['success' => true, 'id' => $this->pdo->lastInsertId()]);
    }

    public function update($data)
    {
        $this->checkAuth();
        $id = $data['id'] ?? null;
        if (!$id)
            Response::error('ID required', 400);

        $stmt = $this->pdo->prepare("SELECT family_id FROM loved_ones WHERE id = ?");
        $stmt->execute([$id]);
        $lo = $stmt->fetch();
        if (!$lo || $lo['family_id'] != $_SESSION['family_id']) {
            Response::error('Not found or unauthorized', 404);
        }

        $this->processPhoto($data);

        $fields = ['name', 'relationship', 'photo', 'dob', 'address', 'gp_details', 'medicare_number', 'insurance', 'conditions', 'allergies', 'medications', 'notes'];
        $updateStrs = [];
        $updateData = [];

        foreach ($fields as $field) {
            if (isset($data[$field])) {
                $updateStrs[] = "$field = ?";
                $updateData[] = $data[$field];
            }
        }

        if (empty($updateStrs))
            Response::json(['success' => true]);

        $updateSql = implode(', ', $updateStrs);
        $updateData[] = $id;

        $stmt = $this->pdo->prepare("UPDATE loved_ones SET $updateSql WHERE id = ?");
        $stmt->execute($updateData);
        Response::json(['success' => true]);
    }
    public function delete($data)
    {
        $this->checkAuth();
        $id = $data['id'] ?? null;
        if (!$id) {
            Response::error('ID required', 400);
        }

        $stmt = $this->pdo->prepare("SELECT family_id FROM loved_ones WHERE id = ?");
        $stmt->execute([$id]);
        $lo = $stmt->fetch();
        if (!$lo || $lo['family_id'] != $_SESSION['family_id']) {
            Response::error('Not found or unauthorized', 404);
        }

        $stmt = $this->pdo->prepare("DELETE FROM loved_ones WHERE id = ?");
        $stmt->execute([$id]);
        Response::json(['success' => true]);
    }
}
