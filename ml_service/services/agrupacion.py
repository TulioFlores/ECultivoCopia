import pandas as pd

from sklearn.cluster import KMeans

import joblib

df = pd.read_csv('ml/dataset.csv')

X = df.drop('estado', axis=1)

modelo = KMeans(n_clusters=3)

modelo.fit(X)

joblib.dump(modelo, 'ml/kmeans.pkl')