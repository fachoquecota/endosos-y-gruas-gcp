# --- build: las URLs de las APIs se inyectan al compilar ---
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_ENDOSOS_URL
ARG VITE_RUTAS_URL
ARG VITE_CLIENT_ID=reto-frontend
ARG VITE_CLIENT_SECRET=reto-frontend-secreto
RUN npm run build

# --- runtime: nginx sirviendo estáticos en el puerto de Cloud Run ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
