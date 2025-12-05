import { SharedArray } from 'k6/data';
import { config } from '../config/config.js';
import { CrocodilePage } from '../pages/CrocodilePage.js';

const users = new SharedArray('users', function () {
    return JSON.parse(open('../data/usersData.json'));
});

export const options = {
    vus: 1,
    iterations: users.length,
};

export default function () {
    const crocPage = new CrocodilePage(config.baseUrl);
    const user = users[__ITER]; 

    console.log(`Setting up user: ${user.username}...`);

    const res = crocPage.register(user.username, user.password, user.email);
    
    if (res.status === 201) {
        console.log(` Created ${user.username}`);
    } else {
        console.log(`  Skipped ${user.username} (Status: ${res.status})`);
    }
}