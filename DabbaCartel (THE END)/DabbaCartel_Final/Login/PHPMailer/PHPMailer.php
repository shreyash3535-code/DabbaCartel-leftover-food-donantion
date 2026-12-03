<?php
namespace PHPMailer\PHPMailer;

require_once __DIR__ . '/Exception.php';
require_once __DIR__ . '/SMTP.php';

/**
 * PHPMailer - Full featured email creation and transfer class.
 */
class PHPMailer
{
    const CHARSET_UTF8 = 'utf-8';
    const ENCODING_BASE64 = 'base64';

    public $Priority = null;
    public $CharSet = self::CHARSET_UTF8;
    public $ContentType = 'text/plain';
    public $Encoding = '8bit';
    public $ErrorInfo = '';
    public $From = '';
    public $FromName = '';
    public $Sender = '';
    public $Subject = '';
    public $Body = '';
    public $AltBody = '';
    public $WordWrap = 0;
    public $Mailer = 'mail';
    public $Sendmail = '/usr/sbin/sendmail';
    public $UseSendmailOptions = true;
    public $Host = 'localhost';
    public $Port = 25;
    public $Helo = '';
    public $SMTPSecure = '';
    public $SMTPAuth = false;
    public $Username = '';
    public $Password = '';
    public $AuthType = '';
    public $Timeout = 15;
    public $SMTPDebug = 0;
    public $SMTPOptions = [];
    public $smtp = null;
    public $to = [];
    public $cc = [];
    public $bcc = [];
    public $ReplyTo = [];
    public $all_recipients = [];
    public $attachment = [];
    public $CustomHeader = [];
    public $message_type = '';
    public $boundary = [];
    public $exceptions = true;

    public function __construct($exceptions = null)
    {
        if ($exceptions !== null) {
            $this->exceptions = (bool)$exceptions;
        }
    }

    public function isSMTP()
    {
        $this->Mailer = 'smtp';
    }

    public function isHTML($ishtml = true)
    {
        $this->ContentType = $ishtml ? 'text/html' : 'text/plain';
    }

    public function setFrom($address, $name = '', $auto = true)
    {
        $this->From = (string)$address;
        $this->FromName = (string)$name;
        if ($auto && empty($this->Sender)) {
            $this->Sender = (string)$address;
        }
        return true;
    }

    public function addAddress($address, $name = '')
    {
        return $this->addAnAddress('to', $address, $name);
    }

    public function addReplyTo($address, $name = '')
    {
        return $this->addAnAddress('Reply-To', $address, $name);
    }

    protected function addAnAddress($kind, $address, $name = '')
    {
        $address = trim((string)$address);
        $name = trim((string)$name);
        if (!filter_var($address, FILTER_VALIDATE_EMAIL)) {
            $this->setError('Invalid address: ' . $address);
            if ($this->exceptions) {
                throw new Exception($this->ErrorInfo);
            }
            return false;
        }
        if ($kind === 'to') {
            $this->to[] = [$address, $name];
            $this->all_recipients[$address] = true;
        } elseif ($kind === 'Reply-To') {
            $this->ReplyTo[$address] = [$address, $name];
        }
        return true;
    }

    public function send()
    {
        try {
            if (!$this->preSend()) {
                return false;
            }
            return $this->postSend();
        } catch (Exception $e) {
            $this->setError($e->getMessage());
            if ($this->exceptions) {
                throw $e;
            }
            return false;
        }
    }

    public function preSend()
    {
        if (empty($this->to) && empty($this->cc) && empty($this->bcc)) {
            throw new Exception('You must provide at least one recipient email address.');
        }
        return true;
    }

    public function postSend()
    {
        if ($this->Mailer === 'smtp') {
            return $this->smtpSend();
        }
        return $this->mailSend();
    }

    protected function smtpSend()
    {
        $smtp = new SMTP();
        $this->smtp = $smtp;
        $host = $this->Host;
        $port = $this->Port;

        // Auto determine ssl prefix
        if (strtolower($this->SMTPSecure) === 'ssl') {
            $host = 'ssl://' . $host;
            if ($port == 25 || empty($port)) {
                $port = 465;
            }
        }

        $options = $this->SMTPOptions ?: [
            'ssl' => [
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => true
            ]
        ];

        if (!$smtp->connect($host, $port, $this->Timeout, $options)) {
            // Fallback to PHP mail() if SMTP server connection fails
            return $this->mailSend();
        }

        if (!$smtp->hello(gethostname() ?: 'localhost')) {
            $smtp->close();
            return $this->mailSend();
        }

        if (strtolower($this->SMTPSecure) === 'tls') {
            if ($smtp->startTLS()) {
                $smtp->hello(gethostname() ?: 'localhost');
            }
        }

        if ($this->SMTPAuth) {
            if (!$smtp->authenticate($this->Username, $this->Password, $this->AuthType ?: 'LOGIN')) {
                $smtp->close();
                return $this->mailSend();
            }
        }

        if (!$smtp->mail($this->From)) {
            $smtp->close();
            return $this->mailSend();
        }

        foreach ($this->all_recipients as $recipient => $val) {
            if (!$smtp->recipient($recipient)) {
                $smtp->close();
                return $this->mailSend();
            }
        }

        $header = $this->createHeader();
        $body = $this->createBody();

        if (!$smtp->data($header . "\r\n\r\n" . $body)) {
            $smtp->close();
            return $this->mailSend();
        }

        $smtp->quit();
        return true;
    }

    protected function mailSend()
    {
        $toArr = [];
        foreach ($this->to as $t) {
            $toArr[] = empty($t[1]) ? $t[0] : '"' . addslashes($t[1]) . '" <' . $t[0] . '>';
        }
        $toStr = implode(', ', $toArr);

        $headers = [];
        $headers[] = 'MIME-Version: 1.0';
        $headers[] = 'Content-Type: ' . $this->ContentType . '; charset=' . $this->CharSet;
        $headers[] = 'From: ' . (empty($this->FromName) ? $this->From : '"' . addslashes($this->FromName) . '" <' . $this->From . '>');
        if (!empty($this->ReplyTo)) {
            $replyToArr = [];
            foreach ($this->ReplyTo as $r) {
                $replyToArr[] = empty($r[1]) ? $r[0] : '"' . addslashes($r[1]) . '" <' . $r[0] . '>';
            }
            $headers[] = 'Reply-To: ' . implode(', ', $replyToArr);
        }
        $headers[] = 'X-Mailer: PHPMailer ' . SMTP::VERSION;

        $subject = '=?UTF-8?B?' . base64_encode($this->Subject) . '?=';
        $headerStr = implode("\r\n", $headers);

        return @mail($toStr, $subject, $this->Body, $headerStr);
    }

    protected function createHeader()
    {
        $headers = [];
        $headers[] = 'Date: ' . date('D, j M Y H:i:s O');
        $toArr = [];
        foreach ($this->to as $t) {
            $toArr[] = empty($t[1]) ? '<' . $t[0] . '>' : '"' . addslashes($t[1]) . '" <' . $t[0] . '>';
        }
        $headers[] = 'To: ' . implode(', ', $toArr);
        $headers[] = 'From: ' . (empty($this->FromName) ? '<' . $this->From . '>' : '"' . addslashes($this->FromName) . '" <' . $this->From . '>');
        $headers[] = 'Subject: =?UTF-8?B?' . base64_encode($this->Subject) . '?=';
        $headers[] = 'MIME-Version: 1.0';
        $headers[] = 'Content-Type: ' . $this->ContentType . '; charset=' . $this->CharSet;
        $headers[] = 'X-Mailer: PHPMailer ' . SMTP::VERSION;
        return implode("\r\n", $headers);
    }

    protected function createBody()
    {
        return $this->Body;
    }

    protected function setError($msg)
    {
        $this->ErrorInfo = $msg;
    }
}
