from flask import Flask, jsonify
from flask_cors import CORS
from routers.location_scorer import location_bp
from routers.listing_reviewer import listing_bp
from routers.pricing_engine import pricing_bp
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": ["http://localhost:5000", "http://127.0.0.1:5000"]}})

app.register_blueprint(location_bp)
app.register_blueprint(listing_bp)
app.register_blueprint(pricing_bp)

@app.route("/", methods=["GET"])
def health_check():
    return jsonify({"status": "PropNest AI Service running"})

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=True)
