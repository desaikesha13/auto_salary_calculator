// Test script to verify attendance and salary endpoints
const testEndpoints = async () => {
    const baseURL = 'http://localhost:8000';

    // 1. Login to get token
    console.log('1. Logging in...');
    const loginResponse = await fetch(`${baseURL}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'username=admin&password=admin123'
    });

    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);

    if (!loginData.access_token) {
        console.error('Failed to get token!');
        return;
    }

    const token = loginData.access_token;
    console.log('Token obtained:', token.substring(0, 20) + '...');

    // 2. Test attendance endpoint
    console.log('\n2. Testing /api/attendance...');
    const attendanceResponse = await fetch(`${baseURL}/api/attendance`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Origin': 'http://localhost:5173'
        }
    });

    console.log('Attendance status:', attendanceResponse.status);
    console.log('Attendance CORS headers:', {
        'access-control-allow-origin': attendanceResponse.headers.get('access-control-allow-origin'),
        'access-control-allow-credentials': attendanceResponse.headers.get('access-control-allow-credentials')
    });

    if (attendanceResponse.ok) {
        const attendanceData = await attendanceResponse.json();
        console.log('Attendance data count:', attendanceData.length);
        console.log('First record:', attendanceData[0]);
    } else {
        const error = await attendanceResponse.text();
        console.error('Attendance error:', error);
    }

    // 3. Test salary endpoint
    console.log('\n3. Testing /api/salary/all...');
    const salaryResponse = await fetch(`${baseURL}/api/salary/all`, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Origin': 'http://localhost:5173'
        }
    });

    console.log('Salary status:', salaryResponse.status);
    console.log('Salary CORS headers:', {
        'access-control-allow-origin': salaryResponse.headers.get('access-control-allow-origin'),
        'access-control-allow-credentials': salaryResponse.headers.get('access-control-allow-credentials')
    });

    if (salaryResponse.ok) {
        const salaryData = await salaryResponse.json();
        console.log('Salary data count:', salaryData.length);
        console.log('First record:', salaryData[0]);
    } else {
        const error = await salaryResponse.text();
        console.error('Salary error:', error);
    }
};

// Run the test
testEndpoints().catch(console.error);
