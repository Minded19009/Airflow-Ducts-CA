<?php
// PHP 7.4+. Hosting mail transport; no SMTP credentials required here.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond(int $code, string $message): void {
    http_response_code($code);
    echo json_encode(['ok' => $code === 200, 'message' => $message]);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST'); respond(405, 'Please submit the website form.');
}
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) respond(413, 'Your message is too long.');
// Only this domain can initiate browser submissions; no permissive CORS headers.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !in_array(strtolower((string)parse_url($origin, PHP_URL_HOST)), ['airflowducts.ca', 'www.airflowducts.ca'], true)) {
    respond(403, 'Please submit this form on airflowducts.ca.');
}
function field(string $name, int $limit, bool $required = false): string {
    $value = $_POST[$name] ?? '';
    if (!is_string($value)) respond(422, 'Please check your form details.');
    $value = trim($value);
    if (strlen($value) > $limit || ($required && $value === '')) respond(422, 'Please complete all required fields and keep your message within 5,000 characters.');
    return $value;
}
if (field('website', 200) !== '') respond(422, 'Unable to submit this request.');
$type = field('form_type', 20, true);
if (!in_array($type, ['appointment', 'inspection'], true)) respond(422, 'Invalid form.');
$name = field('name', 120, $type === 'appointment');
$email = field('email', 254, true);
$phone = field('phone', 40, true);
$message = field('message', 5000);
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) respond(422, 'Please enter a valid email address.');
if (!preg_match('/^[0-9+().\s\-]{7,40}$/', $phone) || strlen(preg_replace('/\D/', '', $phone)) < 7) respond(422, 'Please enter a valid phone number.');
$postal = field('postal', 20, $type === 'appointment');
$package = field('package', 20, $type === 'appointment');
if ($type === 'appointment' && !in_array($package, ['Basic', 'Premium'], true)) respond(422, 'Please select a package.');
// Per-IP throttle in host temporary storage, never in the public document root.
$path = sys_get_temp_dir() . '/airflow-form-' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? 'unknown')) . '.json';
$lock = @fopen($path, 'c+');
if (!$lock || !flock($lock, LOCK_EX)) respond(503, 'The form is temporarily unavailable. Please try again later.');
$history = json_decode(stream_get_contents($lock), true);
$now = time();
$history = is_array($history) ? array_values(array_filter($history, function ($t) use ($now) {return is_int($t) && $t > $now - 3600;})) : [];
if (count($history) >= 5 || ($history && $now - max($history) < 30)) {
    flock($lock, LOCK_UN); fclose($lock);
    header('Retry-After: 60'); respond(429, 'Please wait before submitting again. If you have already submitted, avoid sending duplicates.');
}
$history[] = $now;
ftruncate($lock, 0); rewind($lock); fwrite($lock, json_encode($history)); fflush($lock);
flock($lock, LOCK_UN); fclose($lock);
$subject = $type === 'appointment' ? 'Airflow Ducts - New appointment request' : 'Airflow Ducts - Full system inspection question';
$body = "Name: $name\nEmail: $email\nPhone: $phone\n";
if ($type === 'appointment') $body .= "Postal Code: $postal\nPackage: $package\n";
$body .= "\nMessage:\n$message\n";
// Domain-based sender avoids impersonating the visitor's Gmail/Yahoo address.
$headers = ['From' => 'Airflow Ducts <contact@airflowducts.ca>', 'Reply-To' => $email, 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8'];
$sent = function_exists('mail') && @mail('infoairflowducts@gmail.com', $subject, $body, $headers);
if (!$sent) {
    error_log('Airflow website: hosting mail transport did not accept a submission.');
    respond(503, 'Unable to send right now. Please try later or email infoairflowducts@gmail.com.');
}
respond(200, $type === 'appointment' ? 'Your request has been submitted. Your appointment is not confirmed yet; our team will contact you.' : 'Your question has been submitted. Our team will contact you.');
