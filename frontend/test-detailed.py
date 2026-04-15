import requests

# Test with proper error handling
url = "http://localhost:8000"

# 1. Login
print("1. Logging in...")
login_response = requests.post(
    f"{url}/login",
    data={"username": "admin", "password": "admin123"}
)
print(f"Login status: {login_response.status_code}")
token = login_response.json()["access_token"]
print(f"Got token: {token[:20]}...")

# 2. Test attendance with detailed error
print("\n2. Testing /api/attendance...")
headers = {"Authorization": f"Bearer {token}"}
try:
    att_response = requests.get(f"{url}/api/attendance", headers=headers)
    print(f"Status: {att_response.status_code}")
    print(f"Headers: {dict(att_response.headers)}")
    print(f"Content: {att_response.text[:500]}")
    
    if att_response.status_code == 200:
        data = att_response.json()
        print(f"SUCCESS! Got {len(data)} attendance records")
    else:
        print(f"FAILED with status {att_response.status_code}")
except Exception as e:
    print(f"Error: {e}")

# 3. Test salary
print("\n3. Testing /api/salary/all...")
try:
    sal_response = requests.get(f"{url}/api/salary/all", headers=headers)
    print(f"Status: {sal_response.status_code}")
    print(f"Content: {sal_response.text[:500]}")
    
    if sal_response.status_code == 200:
        data = sal_response.json()
        print(f"SUCCESS! Got {len(data)} salary records")
    else:
        print(f"FAILED with status {sal_response.status_code}")
except Exception as e:
    print(f"Error: {e}")
