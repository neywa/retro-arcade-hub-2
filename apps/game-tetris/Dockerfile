FROM registry.access.redhat.com/ubi9/python-39:latest

WORKDIR /app

USER root
RUN chown -R 1001:0 /app && chmod -R ug+rwx /app
USER 1001

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app.py .
COPY src/ ./src/

EXPOSE 8080
CMD ["python", "app.py"]
