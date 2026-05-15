import requests

url = "http://localhost:8000/predict/estres"
payload = {
    "dispositivo_id": "123e4567-e89b-12d3-a456-426614174000",
    "temp_aire": 26.0,
    "hum_aire": 50.0,
    "hum_tierra": 60.0,
    "temp_tierra": 20.0,
    "luz": 30000.0,
    "lluvia": 3000.0,
    "gas": 500.0,
    "ph": 6.5,
    "nitrogeno": 200.0,
    "fosforo": 70.0,
    "potasio": 300.0,
    "conductividad": 1500.0,
    "salinidad": 1.0
}

try:
    response = requests.post(url, json=payload)
    print("Response:", response.json())
except Exception as e:
    print("Error:", e)
