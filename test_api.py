import requests

url = "http://localhost:8000/predict/estres"
payload = {
    "dispositivo_id": "123e4567-e89b-12d3-a456-426614174000",
    "temp_aire": 33.0,
    "hum_aire": 50.0,
    "hum_tierra": 35.0,
    "ph": 6.5,
    "conductividad": 1500.0,
    "luz": 30000.0,
    "gas": 400.0
}

try:
    response = requests.post(url, json=payload)
    print("Status:", response.status_code)
    print("Response:", response.json())
except Exception as e:
    print("Error:", e)
