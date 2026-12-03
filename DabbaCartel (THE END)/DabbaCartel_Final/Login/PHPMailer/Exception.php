<?php
namespace PHPMailer\PHPMailer;

/**
 * PHPMailer Exception class.
 */
class Exception extends \Exception
{
    /**
     * Prettify the exception message.
     *
     * @return string
     */
    public function errorMessage()
    {
        return '<strong>' . htmlspecialchars($this->getMessage(), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . "</strong><br />\n";
    }
}
