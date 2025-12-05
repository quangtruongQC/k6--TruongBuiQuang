import { AuthPage, userData, getRandomUser } from '../pages/AuthPage.js'; 
import { ProductPage } from '../pages/ProductPage.js';
import { check, group, sleep } from 'k6';
import exec from 'k6/execution'; 

export const options = {
    scenarios: {
        // 5 concurrent user register account 
        RegisterAccount: {
            executor: 'shared-iterations', 
            vus: 5,            // 5 VUs running in parallel
            iterations: 5,     // Exactly 5 iterations total (1 per VU)
            maxDuration: '30s',
            exec: 'registerScenario',
        },

        // 10 user login -> browsing product -> random user add to cart
 
        AddToCart: {
            executor: 'per-vu-iterations',
            vus: 10,
            iterations: 5,
            startTime: '35s', // Wait for registration to finish
            exec: 'cartScenario',
        },
    },
};

// --- SCENARIO 1: REGISTER SPECIFIC USERS ---
export function registerScenario() {
    const iterationIndex = exec.scenario.iterationInTest;
    const user = userData[iterationIndex];
    const auth = new AuthPage();  
    auth.register(user); 
}

// --- SCENARIO 2: LOGIN ->BROWSING PRODUCT -> (RANDOM) ADD TO CART ---
export function cartScenario() {
    const auth = new AuthPage();
    const cart = new ProductPage();
    const user = getRandomUser();

    const validIds = [2,3,21,40 ]; 
    const randomId = validIds[Math.floor(Math.random() * validIds.length)];

    auth.login(user);
        cart.viewProduct(randomId);
        sleep(Math.random() * 2 + 1); 
        if (Math.random() < 0.7) { 
            console.log(`User ${user.Email} decided to BUY.`);
            cart.addToCart(randomId);
        } 
}