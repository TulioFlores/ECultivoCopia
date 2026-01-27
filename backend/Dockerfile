# Usamos una versión ligera de Node 18
FROM node:18-alpine

# Creamos la carpeta de trabajo dentro del contenedor
WORKDIR /app

# Copiamos primero los archivos de dependencias
COPY package*.json ./

# Instalamos las dependencias
RUN npm install

# Copiamos el resto del código
COPY . .

# Exponemos el puerto 3000
EXPOSE 3000

# Usamos nodemon para que se reinicie si cambias código
CMD ["npx", "nodemon", "src/index.js"]