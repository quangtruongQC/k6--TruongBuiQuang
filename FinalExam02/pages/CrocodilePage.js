    import http from 'k6/http';
    import { check } from 'k6';

    export class CrocodilePage {
        constructor(baseUrl) {
            this.baseUrl = baseUrl;
            this.endpoints = {
                register: 'user/register/',
                login: 'auth/token/login/',
                myCrocodiles: 'my/crocodiles/', 
                publicCrocodiles: 'public/crocodiles/', 
            };
            
            this.params = {
                headers: { 'Content-Type': 'application/json' },
            };
        }

        register(username, password, email) {
            const url = `${this.baseUrl}${this.endpoints.register}`;
            const payload = JSON.stringify({ username, password, email });

            const res = http.post(url, payload, this.params);

            if (res.status >= 400) {
                console.log(`[Register Fail] ${res.status} ${res.body}`);
            }

            check(res, {
                'Register: Status is 201': (r) => r.status === 201,
                'Register: Has ID': (r) => r.json('id') !== undefined,
            });

            return res;
        }

        login(username, password) {
            const url = `${this.baseUrl}${this.endpoints.login}`;
            const payload = JSON.stringify({ username, password });

            const res = http.post(url, payload, this.params);

            const success = check(res, {
                'Login: Status is 200': (r) => r.status === 200,
                'Login: Has Access Token': (r) => r.json('access') !== undefined,
            });

            if (!success) {
                console.error(`[Login Fail] User: ${username} Status: ${res.status}`);
                return null;
            }

            return res.json('access');
        }

        createCrocodile(token, name, sex, dob) {
            const url = `${this.baseUrl}${this.endpoints.myCrocodiles}`;
            const payload = JSON.stringify({ name, sex, date_of_birth: dob });
            
            const authParams = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            };

            const res = http.post(url, payload, authParams);

            check(res, {
                'Create: Status is 201': (r) => r.status === 201,
                'Create: Name matches': (r) => r.json('name') === name,
            });

            return res;
        }

        logout(token) {
            const url = `${this.baseUrl}auth/token/logout/`;            
            const authParams = {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json' 
                },
            };
        
            const res = http.post(url, null, authParams);        
            check(res, {
                'Logout: Success': (r) => r.status === 200, 
            });
        }
    };