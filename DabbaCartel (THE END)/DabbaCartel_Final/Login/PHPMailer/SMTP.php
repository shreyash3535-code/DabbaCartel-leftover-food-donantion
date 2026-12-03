<?php
namespace PHPMailer\PHPMailer;

/**
 * PHPMailer RFC821/2821/5321 SMTP implementation.
 */
class SMTP
{
    const VERSION = '6.9.1';
    const CRLF = "\r\n";
    const DEFAULT_PORT = 25;
    const MAX_LINE_LENGTH = 998;

    public $smtp_conn = null;
    public $error = ['error' => '', 'detail' => '', 'smtp_code' => '', 'smtp_code_ex' => ''];
    public $helo_rply = null;
    public $server_caps = null;
    public $last_reply = '';
    public $Timeout = 15;
    public $Timelimit = 30;

    public function connect($host, $port = null, $timeout = 15, $options = [])
    {
        $this->error = ['error' => '', 'detail' => '', 'smtp_code' => '', 'smtp_code_ex' => ''];
        if ($this->connected()) {
            $this->error['error'] = 'Already connected to a server';
            return false;
        }
        if (empty($port)) {
            $port = self::DEFAULT_PORT;
        }
        $socket_context = stream_context_create($options);
        $errno = 0;
        $errstr = '';
        $this->smtp_conn = @stream_socket_client(
            $host . ':' . $port,
            $errno,
            $errstr,
            $timeout,
            STREAM_CLIENT_CONNECT,
            $socket_context
        );
        if (!is_resource($this->smtp_conn)) {
            $this->error = [
                'error' => 'Failed to connect to server',
                'detail' => $errstr,
                'smtp_code' => $errno,
                'smtp_code_ex' => ''
            ];
            return false;
        }
        stream_set_timeout($this->smtp_conn, $timeout, 0);
        $announce = $this->get_lines();
        return true;
    }

    public function startTLS()
    {
        if (!$this->sendCommand('STARTTLS', 'STARTTLS', 220)) {
            return false;
        }
        $crypto_method = STREAM_CRYPTO_METHOD_TLS_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
        if (!stream_socket_enable_crypto($this->smtp_conn, true, $crypto_method)) {
            return false;
        }
        return true;
    }

    public function authenticate($username, $password, $authtype = 'LOGIN')
    {
        if (strtoupper($authtype) === 'PLAIN') {
            if (!$this->sendCommand('AUTH', 'AUTH PLAIN', 334)) {
                return false;
            }
            if (!$this->sendCommand('User & Password', base64_encode("\0" . $username . "\0" . $password), 235)) {
                return false;
            }
        } else {
            // Default LOGIN
            if (!$this->sendCommand('AUTH', 'AUTH LOGIN', 334)) {
                return false;
            }
            if (!$this->sendCommand('Username', base64_encode($username), 334)) {
                return false;
            }
            if (!$this->sendCommand('Password', base64_encode($password), 235)) {
                return false;
            }
        }
        return true;
    }

    public function connected()
    {
        if (is_resource($this->smtp_conn)) {
            $sock_status = stream_get_meta_data($this->smtp_conn);
            if ($sock_status['eof']) {
                $this->close();
                return false;
            }
            return true;
        }
        return false;
    }

    public function close()
    {
        $this->error = ['error' => '', 'detail' => '', 'smtp_code' => '', 'smtp_code_ex' => ''];
        $this->server_caps = null;
        $this->helo_rply = null;
        if (is_resource($this->smtp_conn)) {
            fclose($this->smtp_conn);
            $this->smtp_conn = null;
        }
    }

    public function sendCommand($commandName, $command, $expect)
    {
        if (!$this->connected()) {
            $this->error['error'] = "Called $commandName() without being connected";
            return false;
        }
        $this->client_send($command . self::CRLF);
        $this->last_reply = $this->get_lines();
        $code = (int)substr($this->last_reply, 0, 3);
        if (!in_array($code, (array)$expect, true)) {
            $this->error = [
                'error' => "$commandName command failed",
                'detail' => $this->last_reply,
                'smtp_code' => $code,
                'smtp_code_ex' => ''
            ];
            return false;
        }
        return true;
    }

    public function hello($host = '')
    {
        if (!$this->connected()) {
            return false;
        }
        if (empty($host)) {
            $host = 'localhost';
        }
        return $this->sendCommand('EHLO', 'EHLO ' . $host, 250) || $this->sendCommand('HELO', 'HELO ' . $host, 250);
    }

    public function mail($from)
    {
        return $this->sendCommand('MAIL FROM', 'MAIL FROM:<' . $from . '>', 250);
    }

    public function recipient($to)
    {
        return $this->sendCommand('RCPT TO', 'RCPT TO:<' . $to . '>', [250, 251]);
    }

    public function data($msg_data)
    {
        if (!$this->sendCommand('DATA', 'DATA', 354)) {
            return false;
        }
        $msg_data = str_replace(["\r\n", "\r"], "\n", $msg_data);
        $lines = explode("\n", $msg_data);
        $field = substr($lines[0], 0, strpos($lines[0], ':'));
        $in_headers = false;
        if (!empty($field) && strpos($field, ' ') === false) {
            $in_headers = true;
        }
        $max_line_length = self::MAX_LINE_LENGTH;
        foreach ($lines as $line) {
            $lines_out = [];
            if ($in_headers && $line === '') {
                $in_headers = false;
            }
            while (isset($line[$max_line_length])) {
                $pos = strrpos(substr($line, 0, $max_line_length), ' ');
                if (!$pos) {
                    $pos = $max_line_length - 1;
                    $lines_out[] = substr($line, 0, $pos);
                    $line = substr($line, $pos);
                } else {
                    $lines_out[] = substr($line, 0, $pos);
                    $line = substr($line, $pos + 1);
                }
                if ($in_headers) {
                    $line = "\t" . $line;
                }
            }
            $lines_out[] = $line;
            foreach ($lines_out as $line_out) {
                if (!empty($line_out) && $line_out[0] === '.') {
                    $line_out = '.' . $line_out;
                }
                $this->client_send($line_out . self::CRLF);
            }
        }
        $this->client_send('.' . self::CRLF);
        $this->last_reply = $this->get_lines();
        $code = (int)substr($this->last_reply, 0, 3);
        if ($code !== 250) {
            $this->error = [
                'error' => 'DATA not accepted from server',
                'detail' => $this->last_reply,
                'smtp_code' => $code,
                'smtp_code_ex' => ''
            ];
            return false;
        }
        return true;
    }

    public function quit($close_on_error = true)
    {
        $noerror = $this->sendCommand('QUIT', 'QUIT', 221);
        $err = $this->error;
        $this->close();
        $this->error = $err;
        return $noerror;
    }

    public function client_send($data)
    {
        return @fwrite($this->smtp_conn, $data);
    }

    public function get_lines()
    {
        if (!is_resource($this->smtp_conn)) {
            return '';
        }
        $data = '';
        $endtime = 0;
        stream_set_timeout($this->smtp_conn, $this->Timeout);
        if ($this->Timelimit > 0) {
            $endtime = time() + $this->Timelimit;
        }
        while (is_resource($this->smtp_conn) && !feof($this->smtp_conn)) {
            $str = @fgets($this->smtp_conn, 515);
            $data .= $str;
            if (!isset($str[3]) || (isset($str[3]) && $str[3] === ' ')) {
                break;
            }
            $info = stream_get_meta_data($this->smtp_conn);
            if ($info['timed_out']) {
                break;
            }
            if ($endtime && time() > $endtime) {
                break;
            }
        }
        return $data;
    }
}
