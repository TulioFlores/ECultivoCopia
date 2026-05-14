import joblib
import numpy as np

modelo = joblib.load('ml/modelo.pkl')

def predecir(data):

    datos = np.array([[
        data.temperatura,
        data.humedad,
        data.humedad_suelo,
        data.ph,
        data.ec,
        data.luminosidad,
        data.co2
    ]])

    prediccion = modelo.predict(datos)

    return prediccion[0]