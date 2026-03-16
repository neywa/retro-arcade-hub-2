FROM registry.access.redhat.com/ubi9/nodejs-20:latest

WORKDIR /app

USER root
RUN chown -R 1001:0 /app && chmod -R ug+rwx /app
USER 1001

COPY package*.json ./
RUN npm install

COPY server.js .
COPY src/ ./src/

EXPOSE 8080
CMD ["node", "server.js"]
