import http from 'k6/http';
import { check } from 'k6';
import { config } from '../config/config.js'; 
import { SharedArray } from 'k6/data';

export const userData = new SharedArray('UserInformation', () => {
    return JSON.parse(open('../data/users.json'));
});

export function getRandomUser() {
    return userData[Math.floor(Math.random() * userData.length)];
}

export class AuthPage {
    constructor() {
        this.registerUrl = `${config.baseUrl}register`;
        this.loginUrl = `${config.baseUrl}login`;
    }

    getCsrfToken(url) {
        const res = http.get(url);
        return res.html().find('input[name=__RequestVerificationToken]').attr('value');
    }

    register(user) {
        const token = this.getCsrfToken(this.registerUrl + '/');     
        const payload = {
            Gender: user.Gender,
            FirstName: user.FirstName,
            LastName: user.LastName,
            Email: user.Email,
            Password: user.Password,
            ConfirmPassword: user.ConfirmPassword,
            __RequestVerificationToken: token,
        };
        
        const res = http.post(`${this.registerUrl}?returnUrl=%2F/`, payload);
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