# ============================================================
# SLIDE 18 – Docker: Multi-stage Dockerfile for Angular (nginx)
# Stage 1 builds → Stage 2 serves via nginx
# ============================================================

# Stage 1: Build Angular
FROM node:20-alpine AS build
WORKDIR /app
COPY task-manager-ng/package*.json ./
RUN npm ci --legacy-peer-deps
COPY task-manager-ng/ .
RUN npm run build

# Stage 2: Serve with nginx
FROM nginx:alpine AS runtime
COPY --from=build /app/dist/task-manager-ng/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
