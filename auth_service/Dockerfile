# Usamos una versión de Node ligera pero estable
FROM node:18-alpine

# Instalamos dependencias necesarias para compilar librerías nativas (como bcrypt)
RUN apk add --no-cache python3 make g++

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiamos los archivos de definición de dependencias
COPY package*.json ./

# Instalamos las dependencias
RUN npm install

# Copiamos el resto del código del microservicio
COPY . .

# Exponemos el puerto definido en tu app (3001)
EXPOSE 3001

# Comando para arrancar el servicio
CMD ["npm", "run", "dev"]