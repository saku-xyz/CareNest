<?php
class UpdateController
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
        $loved_one_id = $_GET['loved_one_id'] ?? null;
        $args = [];
        $where = "WHERE lo.family_id = ?";
        $args[] = $_SESSION['family_id'];

        if ($loved_one_id) {
            $where .= " AND u.loved_one_id = ?";
            $args[] = $loved_one_id;
        }

        $stmt = $this->pdo->prepare("
            SELECT u.*, lo.name as loved_one_name, usr.name as user_name 
            FROM updates u
            JOIN loved_ones lo on u.loved_one_id = lo.id
            JOIN users usr on u.user_id = usr.id
            $where
            ORDER BY u.created_at DESC
        ");
        $stmt->execute($args);
        Response::json(['updates' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    public function latest()
    {
        $this->checkAuth();
        $stmt = $this->pdo->prepare("
            SELECT u1.* 
            FROM updates u1
            LEFT JOIN updates u2
            ON (u1.loved_one_id = u2.loved_one_id AND u1.created_at < u2.created_at)
            JOIN loved_ones lo ON u1.loved_one_id = lo.id
            WHERE u2.id IS NULL AND lo.family_id = ?
        ");
        $stmt->execute([$_SESSION['family_id']]);
        Response::json(['latest_updates' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    public function activities()
    {
        $this->checkAuth();
        $loved_one_id = $_GET['loved_one_id'] ?? null;
        $args = [];
        $where = "WHERE lo.family_id = ?";
        $args[] = $_SESSION['family_id'];

        if ($loved_one_id) {
            $where .= " AND a.loved_one_id = ?";
            $args[] = $loved_one_id;
        }

        $stmt = $this->pdo->prepare("
            SELECT a.*, usr.name as user_name, lo.name as loved_one_name
            FROM activity_logs a
            JOIN loved_ones lo ON a.loved_one_id = lo.id
            JOIN users usr ON a.user_id = usr.id
            $where
            ORDER BY a.created_at DESC
            LIMIT 50
        ");
        $stmt->execute($args);
        Response::json(['activities' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    public function add($data)
    {
        $this->checkAuth();

        $loved_one_id = $data['loved_one_id'] ?? null;
        $wellbeing = $data['wellbeing'] ?? null;
        if (!$loved_one_id || !$wellbeing)
            Response::error('Missing fields', 400);

        $stmtL = $this->pdo->prepare("SELECT family_id FROM loved_ones WHERE id = ?");
        $stmtL->execute([$loved_one_id]);
        $lo = $stmtL->fetch();
        if (!$lo || $lo['family_id'] != $_SESSION['family_id']) {
            Response::error('Not found or unauthorized', 404);
        }

        $c = isset($data['carer_visit']) && $data['carer_visit'] ? 1 : 0;
        $m = isset($data['meal_eaten']) && $data['meal_eaten'] ? 1 : 0;
        $med = isset($data['medication_taken']) && $data['medication_taken'] ? 1 : 0;
        $n = $data['notes'] ?? null;

        // Fetch latest to compare
        $stmtLast = $this->pdo->prepare("SELECT * FROM updates WHERE loved_one_id = ? ORDER BY created_at DESC LIMIT 1");
        $stmtLast->execute([$loved_one_id]);
        $last = $stmtLast->fetch();

        $actioned = $data['actioned_items'] ?? null;

        // Detect changes for activity_logs
        $logs = [];
        $logWB = $actioned ? !empty($actioned['wellbeing']) : (!$last || $last['wellbeing'] !== $wellbeing);
        if ($logWB) {
            $logs[] = ['type' => 'Wellbeing', 'detail' => "Wellbeing marked as $wellbeing"];
        }
        $logCarer = $actioned ? !empty($actioned['carer_visit']) : (!$last || $last['carer_visit'] != $c);
        if ($logCarer) {
            $state = $c ? 'Completed' : 'Missed';
            $logs[] = ['type' => 'Carer Visit', 'detail' => "Carer visit marked as $state"];
        }
        $logMeal = $actioned ? !empty($actioned['meal_eaten']) : (!$last || $last['meal_eaten'] != $m);
        if ($logMeal) {
            $state = $m ? 'Eaten' : 'Missed';
            $logs[] = ['type' => 'Meal', 'detail' => "Meal state marked as $state"];
        }
        $logMed = $actioned ? !empty($actioned['medication_taken']) : (!$last || $last['medication_taken'] != $med);
        if ($logMed) {
            $state = $med ? 'Taken' : 'Missed';
            $logs[] = ['type' => 'Medication', 'detail' => "Medication marked as $state"];
        }
        if ($n) {
            $logs[] = ['type' => 'Note', 'detail' => "Added a note"];
        }

        // Only insert update if there are meaningful changes or a note
        if (!empty($logs)) {
            $stmt = $this->pdo->prepare("
                INSERT INTO updates (loved_one_id, user_id, wellbeing, carer_visit, meal_eaten, medication_taken, notes) 
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([$loved_one_id, $_SESSION['user_id'], $wellbeing, $c, $m, $med, $n]);

            $logStmt = $this->pdo->prepare("INSERT INTO activity_logs (loved_one_id, user_id, action_type, action_detail) VALUES (?, ?, ?, ?)");
            foreach ($logs as $log) {
                $logStmt->execute([$loved_one_id, $_SESSION['user_id'], $log['type'], $log['detail']]);
            }
        }

        Response::json(['success' => true]);
    }
}
