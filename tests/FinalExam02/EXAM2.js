import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    scenarios: {
        register_users: {
            executor: 'per-vu-iterations',
            exec: 'registerUser',
            vus: 5,
            iterations: 5,
        },
        login_create_logout: {
            executor: 'constant-arrival-rate',
            exec: 'loginCreateLogout',
            rate: 5,
            timeUnit: '1s',
            duration: '30s',
            preAllocatedVUs: 10,
            startTime: '5s',
        },
    },
};

const BASE_URL = 'https://test-api.k6.io';
const CROCODILES_URL = `${BASE_URL}/my/crocodiles/`;

export function registerUser() {
    const username = `user_${Math.random().toString(36).substring(2, 8)}`;
    const payload = JSON.stringify({
        username: username,
        password: 'password123',
    });

    const res = http.post(`${BASE_URL}/user/register/`, payload, {
        headers: { 'Content-Type': 'application/json' },
    });

    check(res, {
        'register success': (r) => r.status === 201,
    });

    sleep(1);
}

export function loginCreateLogout() {
    const loginPayload = JSON.stringify({
        username: 'testuser',
        password: 'password123',
    });

    const loginRes = http.post(`${BASE_URL}/auth/token/login/`, loginPayload, {
        headers: { 'Content-Type': 'application/json' },
    });

    check(loginRes, {
        'login success': (r) => r.status === 200,
    });

    const token = loginRes.json('access');

    const crocPayload = JSON.stringify({
        name: `Croc_${Math.random().toString(36).substring(2, 6)}`,
        sex: 'M',
        date_of_birth: '2010-01-01',
    });

    const createRes = http.post(CROCODILES_URL, crocPayload, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
    });

    check(createRes, {
        'crocodile created': (r) => r.status === 201,
    });

    const logoutRes = http.post(`${BASE_URL}/auth/token/logout/`, null, {
        headers: { Authorization: `Bearer ${token}` },
    });

    check(logoutRes, {
        'logout success': (r) => r.status === 204,
    });

    sleep(1);
}