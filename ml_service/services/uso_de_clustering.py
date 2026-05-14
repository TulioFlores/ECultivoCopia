import joblib
import numpy as np

modelo = joblib.load('ml/kmeans.pkl')

def cluster(data):

    valores = np.array([[
        data.temperatura,
        data.humedad,
        data.humedad_suelo,
        data.ph,
        data.ec,
        data.luminosidad,
        data.co2
    ]])

    grupo = modelo.predict(valores)

    return grupo[0]