from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.ensemble import RandomForestRegressor
import numpy as np

app = Flask(__name__)
CORS(app)

# Synthetic teaching data only. Replace with a consented, quality-checked dataset
# and evaluate on a held-out test set before any real-world use.
rng = np.random.default_rng(7)
X = rng.integers(40, 101, size=(500, 4))
noise = rng.normal(0, 5, size=500)
y = np.clip(
    X[:, 0] * .20 + X[:, 1] * .40 + X[:, 2] * .15 + X[:, 3] * .25 + noise,
    0, 100
)
model = RandomForestRegressor(n_estimators=120, random_state=7)
model.fit(X, y)

@app.post("/predict")
def predict():
    data = request.get_json(silent=True) or {}
    keys = ["attendance", "internal", "assignments", "previous"]
    try:
        values = [float(data[k]) for k in keys]
    except (KeyError, TypeError, ValueError):
        return jsonify({"error": "All four numeric inputs are required."}), 400

    if any(v < 0 or v > 100 for v in values):
        return jsonify({"error": "Values must be between 0 and 100."}), 400

    estimate = round(float(model.predict(np.array(values).reshape(1, -1))[0]), 1)
    category = "Strong progress" if estimate >= 80 else (
        "Steady progress" if estimate >= 65 else "May benefit from support"
    )
    suggestions = (
        ["Continue the current learning routine.", "Try extension activities to deepen understanding."]
        if estimate >= 80 else
        ["Review topics with lower assessment scores.", "Keep assignment submissions consistent."]
        if estimate >= 65 else
        ["Offer a supportive check-in with a faculty mentor.", "Identify topics where extra practice may help."]
    )
    return jsonify({
        "estimated_score": estimate,
        "category": category,
        "suggestions": suggestions,
        "note": "Experimental estimate from a model trained on synthetic demo data; not an official grade."
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=True)
