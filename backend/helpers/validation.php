<?php

function validateLogin(array $input): array
{
    $email    = $input['email'] ?? '';
    $password = $input['password'] ?? '';

    $email    = is_string($email) ? trim($email) : '';
    $password = is_string($password) ? $password : '';

    $error = null;

    if ($email === '') {
        $error = 'Please enter your email address';
    } elseif (strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Please enter a valid email';
    } elseif ($password === '') {
        $error = 'Please enter your password';
    }

    return ['error' => $error, 'email' => $email, 'password' => $password];
}