FROM nginx:1.27-alpine
COPY index.html styles.css rules.js app.js /usr/share/nginx/html/
EXPOSE 80
