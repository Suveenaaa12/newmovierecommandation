from flask import Flask, request, jsonify
from flask_cors import CORS  # ✅ Add this import
import pandas as pd
import joblib

# Initialize Flask app
app = Flask(__name__)

# ✅ Enable CORS for all routes (or restrict to your frontend URL)
CORS(app, resources={r"/*": {"origins": ["http://localhost:3000", "http://localhost:3001", "http://localhost:3002"]}})

# Load model and label encoder
model = joblib.load("age_category_model.pkl")
label_encoder = joblib.load("label_encoder.pkl")

@app.route('/')
def home():
    return jsonify({"message": "🎬 Movie Age Category Prediction API is running!"})

@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Get JSON data from request
        data = request.get_json()
        
        # Expected fields
        required_fields = ["genre", "description", "releaseYear", "avgRating", "minAgeRequired"]
        for field in required_fields:
            if field not in data:
                return jsonify({"error": f"Missing field: {field}"}), 400
        
        # Convert to DataFrame
        df = pd.DataFrame({
            "genre": [data["genre"]],
            "description": [data["description"]],
            "releaseYear": [data["releaseYear"]],
            "avgRating": [data["avgRating"]],
            "minAgeRequired": [data["minAgeRequired"]]
        })
        
        # Make prediction
        prediction = model.predict(df)
        predicted_label = label_encoder.inverse_transform(prediction)[0]
        
        return jsonify({
            "prediction": predicted_label,
            "status": "success"
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)
