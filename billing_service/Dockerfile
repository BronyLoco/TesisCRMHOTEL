# Usa una imagen de Node ligera
FROM node:20-alpine

# Crear directorio de trabajo
WORKDIR /usr/src/app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias (omitir devDependencies en producción si prefieres)
RUN npm install

# Copiar el resto del código
COPY . .

# Exponer el puerto configurado en el .env
EXPOSE 3004

# Comando para arrancar el servicio
CMD ["npm", "start"]