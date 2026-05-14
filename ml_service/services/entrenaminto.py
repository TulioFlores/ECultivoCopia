import pandas as pd

from sklearn.model_selection import train_test_split

from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import accuracy_score

import joblib

df = pd.read_csv("ml/dataset.csv")

X = df.drop('estado', axis=1)

y = df['estado']

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2
)

modelo = RandomForestClassifier()

modelo.fit(X_train, y_train)

predicciones = modelo.predict(X_test)

print(accuracy_score(y_test, predicciones))

joblib.dump(modelo, 'ml/modelo.pkl')