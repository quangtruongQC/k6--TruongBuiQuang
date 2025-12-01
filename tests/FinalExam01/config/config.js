import papaparse from 'https://jslib.k6.io/papaparse/5.1.1/index.js';
import { SharedArray } from 'k6/data';

export const API_BASE_URL = 'https://test-api.k6.io'; 
export const BASE_URL = 'http://localhost:5000/';

export const userData = new SharedArray('UserInformation', () => {
    return papaparse.parse(open('../data/UsersData.csv'), { header: true }).data;
});

export function getRandomUser() {
    return userData[Math.floor(Math.random() * userData.length)];
}
