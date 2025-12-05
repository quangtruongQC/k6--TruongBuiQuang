import { sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { config, generateNewCroc } from '../config/config.js';
import { CrocodilePage } from '../pages/CrocodilePage.js';

const users = new SharedArray('users', function () {
    return JSON.parse(open('../data/usersData.json'));
});

// --- CONFIGURATION ---
export const options = {
    scenarios: {
        RegisterAccount: {
            executor: 'per-vu-iterations',
            vus: 5,
            iterations: 1,
            exec: 'registerScenario',
            tags: { scenario: 'register' },
        },
        CreateNewCrocodiles: {
            executor: 'constant-arrival-rate',
            duration: '30s',
            rate: 5,
            timeUnit: '1s',
            preAllocatedVUs: 10,
            maxVUs: 15,
            startTime: '5s',
            exec: 'CreateCrocodileScenario',
            tags: { scenario: 'createCrocodile' },
        },
    },
    thresholds: {
        http_req_failed: ['rate<0.01'], // Re-enable this!
        checks: ['rate==1.00'],
    },
};

// --- SCENARIO 1: REGISTER ---
export function registerScenario() {
    const crocPage = new CrocodilePage(config.baseUrl);
    const uniqueId = `${Date.now()}_${__VU}_${Math.random().toString(36).slice(2, 6)}`;
    const user = {
        username: `user_${uniqueId}`,
        password: 'Password@123',
        email: `user_${uniqueId}@example.com`
    };

    crocPage.register(user.username, user.password, user.email);
}

// --- SCENARIO 2: LOGIN -> CREATE -> LOGOUT ---
export function CreateCrocodileScenario() {
    const crocPage = new CrocodilePage(config.baseUrl);
    const newCroc = generateNewCroc();

    const userIndex = (__VU - 1) % users.length;
    const user = users[userIndex];

    const token = crocPage.login(user.username, user.password);
    if (!token) return;

    crocPage.createCrocodile(token, newCroc.name, newCroc.sex, newCroc.dob);

    crocPage.logout(token);
    sleep(0.1);
}