from flask import Flask, render_template, jsonify
import os

app = Flask(__name__,
            static_folder='src',
            template_folder='src',
            static_url_path='/src')

PORT = int(os.environ.get("PORT", 8080))


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/healthz')
def healthz():
    return jsonify({"status": "ok"}), 200


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=PORT)
