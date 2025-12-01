import { AuthPage } from './pages/AuthPage.js';
import { ProductPage } from './pages/ProductPage.js';
import { getRandomUser, userData } from './config/config.js';


export const options = {
    scenarios: {
        RegisterAccount: {
            executor: 'ramping-arrival-rate',
            exec: 'registerScenario',
            preAllocatedVUs: 5,
            stages: [
                { duration: '5s', target: 5 },
                { duration: '10s', target: 5 },
                { duration: '5s', target: 0 },
            ],
        },
        AddToCart: {
            executor: 'per-vu-iterations',
            exec: 'cartScenario',
            vus: 10,
            iterations: 5,
            startTime: '22s', 
        },
    },
};

// --- SCENARIO 1: REGISTER ---
export function registerScenario() {
    const auth = new AuthPage();
    const user = getRandomUser();
    
    auth.register(user);
}

// --- SCENARIO 2: LOGIN & SHOP ---
export function cartScenario() {
    const auth = new AuthPage();
    const cart = new ProductPage();
    const user = getRandomUser();

    auth.login(user);
    cart.addToCart();
}