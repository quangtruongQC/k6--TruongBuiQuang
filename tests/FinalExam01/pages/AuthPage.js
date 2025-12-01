import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config/config.js';

export class AuthPage {
    constructor() {
        this.registerUrl = `${BASE_URL}register`;
        this.loginUrl = `${BASE_URL}login`;
    }

    // Helper to get CSRF Token
    getCsrfToken(url) {
        const res = http.get(url);
        return res.html().find('input[name=__RequestVerificationToken]').attr('value');
    }

    register(user) {
        // 1. Get Token
        const token = this.getCsrfToken(this.registerUrl + '/');

        // 2. Prepare Payload
        const payload = {
            Gender: user.Gender,
            FirstName: user.FirstName,
            LastName: user.LastName,
            Email: user.Email,
            Password: user.Password,
            ConfirmPassword: user.ConfirmPassword,
            __RequestVerificationToken: token,
        };

        // 3. Send Request
        const res = http.post(`${this.registerUrl}?returnUrl=%2F/`, payload);

        // 4. Check
        check(res, { 'User created successfully': (r) => r.status === 200 });
    }

    login(user) {
        const token = this.getCsrfToken(this.loginUrl + '/');
        
        const payload = {
            Email: user.Email,
            Password: user.Password,
            __RequestVerificationToken: token,
        };

        const res = http.post(`${this.loginUrl}?returnurl=%2F/`, payload);

        check(res, { 'User logged in successfully': (r) => r.status === 200 });
    }
}