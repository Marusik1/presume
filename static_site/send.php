<?php
declare(strict_types=1);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method not allowed');
}

function clean_text(string $value, int $limit): string {
    $value = trim(strip_tags($value));
    $value = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $value) ?? '';
    return mb_substr($value, 0, $limit);
}

if (!empty($_POST['website'] ?? '') || empty($_POST['consent'] ?? '')) {
    header('Location: /kontakty/?contact_status=invalid');
    exit;
}

$name = clean_text((string)($_POST['client_name'] ?? ''), 80);
$phone = clean_text((string)($_POST['phone'] ?? ''), 40);
$email = filter_var((string)($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL) ?: '';
$message = clean_text((string)($_POST['message'] ?? ''), 1200);

if ($name === '' || $phone === '') {
    header('Location: /kontakty/?contact_status=invalid');
    exit;
}

$to = 'info@prezum.ru';
$subject = 'Заявка с сайта Презумпция';
$body = "Новая заявка с сайта Презумпция\n\n";
$body .= "Имя: {$name}\n";
$body .= "Телефон: {$phone}\n";
if ($email !== '') { $body .= "Email: {$email}\n"; }
if ($message !== '') { $body .= "Сообщение: {$message}\n"; }

$headers = ['Content-Type: text/plain; charset=UTF-8'];
if ($email !== '') { $headers[] = 'Reply-To: ' . $email; }

$sent = mail($to, $subject, $body, implode("\r\n", $headers));
header('Location: /kontakty/?contact_status=' . ($sent ? 'sent' : 'error'));
