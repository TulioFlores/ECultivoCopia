# Usamos una versión ligera de Node 20 (o la que prefieras)
FROM node:20-alpine

# Instalamos pnpm globalmente
RUN npm install -g pnpm

# Creamos la carpeta de trabajo
WORKDIR /app

# Copiamos los archivos de dependencias
COPY package.json pnpm-lock.yaml* ./

# Instalamos las dependencias
RUN pnpm install

# Copiamos el resto del código
COPY . .

# Exponemos el puerto
EXPOSE 3000

# Comando para desarrollo con recarga automática
CMD ["pnpm", "dev"]
