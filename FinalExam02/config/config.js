export const config = {
    baseUrl: 'http://localhost:3000/',
    headers: {
        'Content-Type': 'application/json',
    },
};

// Data generators can also live here for consistency
export const generateNewCroc = () => ({
    name: 'HybridCroc',
    sex: 'M',
    dob: '2023-05-05'
});