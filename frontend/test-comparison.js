// Simple test to check what's different between working and non-working endpoints
const testComparison = async () => {
    const baseURL = 'http://localhost:8000';

    // Login
    const loginResponse = await fetch(`${baseURL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: 'username=admin&password=admin123'
    });
    const { access_token } = await loginResponse.json();
    const headers = { 'Authorization': `Bearer ${access_token}` };

    // Test working endpoint
    console.log('Testing /api/employees (WORKING):');
    const empResponse = await fetch(`${baseURL}/api/employees`, { headers });
    console.log('Status:', empResponse.status);
    if (empResponse.ok) {
        const data = await empResponse.json();
        console.log('Success! Got', data.length, 'employees');
    }

    // Test non-working endpoint
    console.log('\nTesting /api/attendance (NOT WORKING):');
    const attResponse = await fetch(`${baseURL}/api/attendance`, { headers });
    console.log('Status:', attResponse.status);
    const attText = await attResponse.text();
    console.log('Response:', attText);

    // Check if the endpoints are even registered
    console.log('\nChecking API docs...');
    const docsResponse = await fetch(`${baseURL}/openapi.json`);
    const docs = await docsResponse.json();
    console.log('\nRegistered /api/attendance?', '/api/attendance' in docs.paths);
    console.log('Registered /api/salary/all?', '/api/salary/all' in docs.paths);
    console.log('Registered /api/employees?', '/api/employees' in docs.paths);
};

testComparison().catch(console.error);
