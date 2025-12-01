import { sleep } from 'k6';
import { K6ApiPage } from '../FinalExam01/pages/K6ApiPage.js';

// --- CONFIGURATION ---
export const options = {
    insecureSkipTLSVerify: true,

    scenarios: {
        // Requirement 1: 5 VUs, 5 Iterations each
        register_users: {
            executor: 'per-vu-iterations',
            exec: 'registerScenario',
            vus: 5,
            iterations: 5,
            maxDuration: '10m',
        },
        // Requirement 2: Constant rate 5 iters/s, 30s duration
        login_create_logout: {
            executor: 'constant-arrival-rate',
            exec: 'crocodileLifecycleScenario',
            rate: 5,
            timeUnit: '1s',
            duration: '30s',
            preAllocatedVUs: 10,
            maxVUs: 50, // Allow scaling if network is slow
            startTime: '5s', // Wait for registration to warm up
        },
    },
};

// --- SCENARIO 1: JUST REGISTER ---
export function registerScenario() {
    const api = new K6ApiPage();
    
    // Generate Random Credentials
    const username = `user_${Math.random().toString(36).substring(2, 10)}`;
    const password = 'password123';

    api.register(username, password);
    sleep(1);
}

// --- SCENARIO 2: REGISTER -> LOGIN -> CREATE -> LOGOUT ---
export function crocodileLifecycleScenario() {
    const api = new K6ApiPage();

    // 1. Setup unique user for this iteration
    // (We do this to avoid conflicts with other running VUs)
    const username = `croc_owner_${Math.random().toString(36).substring(2, 10)}`;
    const password = 'password123';

    // 2. Register
    api.register(username, password);

    // 3. Login
    const token = api.login(username, password);

    // 4. Create Crocodile & Logout (Only if login worked)
    if (token) {
        const crocName = `Croc_${Math.random().toString(36).substring(2, 6)}`;
        api.createCrocodile(token, crocName, 'M', '2010-01-01');
        api.logout(token);
    }

    sleep(1);
}