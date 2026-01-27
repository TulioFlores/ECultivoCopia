import express from 'express';

const app = express();
const port = 3000;

app.get('/', (req, res) => {
  res.json({ 
    mensaje: "¡Hola! La API de Smart ECultivo está viva (ES Modules)",
    timestamp: new Date()
  });
});

app.listen(port, () => {
  console.log(`Servidor Backend corriendo en el puerto ${port}`);
});