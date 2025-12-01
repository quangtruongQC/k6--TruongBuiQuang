import http from 'k6/http';
import { check } from 'k6';
import { API_BASE_URL } from '../config/config.js';

export class K6ApiPage {
    constructor() {
        this.urls = {
            register: `${API_BASE_URL}/user/register/`,
            login: `${API_BASE_URL}/auth/token/login/`,
            crocodiles: `${API_BASE_URL}/my/crocodiles/`,
            logout: `${API_BASE_URL}/auth/token/logout/`,
        };

        // Standard Headers + User-Agent Spoofing (To reduce 403 blocks)
        this.params = {
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/plain, */*',
            },
        };
    }

    register(username, password) {
        const payload = JSON.stringify({ username: username, password: password });
        const res = http.post(this.urls.register, payload, this.params);

        // Debug log if registration fails
        if (res.status !== 201) {
            console.error(`[Register Failed] ${res.status} - ${res.body}`);
        }
        
        check(res, { 'register success': (r) => r.status === 201 });
    }

    login(username, password) {
        const payload = JSON.stringify({ username: username, password: password });
        const res = http.post(this.urls.login, payload, this.params);

        check(res, { 'login success': (r) => r.status === 200 });

        // Extract token safely
        try {
            return res.json('access');
        } catch (e) {
            console.error(`[Login Failed] Could not parse token. Status: ${res.status}`);
            return null;
        }
    }

    createCrocodile(token, name, sex, dob) {
        const payload = JSON.stringify({
            name: name,
            sex: sex,
            date_of_birth: dob,
        });

        // Merge the Auth Token with our existing headers
        const authParams = {
            headers: Object.assign({}, this.params.headers, {
                'Authorization': `Bearer ${token}`
            })
        };

        const res = http.post(this.urls.crocodiles, payload, authParams);
        check(res, { 'crocodile created': (r) => r.status === 201 });
    }

    logout(token) {
        const authParams = {
            headers: Object.assign({}, this.params.headers, {
                'Authorization': `Bearer ${token}`
            })
        };

        const res = http.post(this.urls.logout, null, authParams);
        check(res, { 'logout success': (r) => r.status === 204 });
    }
}