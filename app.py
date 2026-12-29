from flask import Flask, request, jsonify
from flask_cors import CORS
from database import save_record, get_records

app = Flask(__name__)
CORS(app)

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        name = data["name"].strip()
        if not name:
            raise ValueError
        result = save_record(name, data["marks"],
                             data["attendance"], data["daily_hours"])
    except (KeyError, TypeError, ValueError, AttributeError):
        return jsonify({"error": "Please enter valid details"}), 400
    except Exception:
            app.logger.exception("Prediction failed")
            return jsonify({
                "error": "Internal server error"
            }), 500
    return jsonify(result)
@app.route("/records", methods=["GET"])
def records():
    try:
        rows = get_records()

        records_list = []

        for row in rows:
            records_list.append({
                "id": row[0],
                "name": row[1],
                "marks": row[2],
                "attendance": row[3],
                "daily_hours": row[4],
                "score": row[5],
                "level": row[6],
                "created_at": row[7]
            })

        return jsonify(records_list)

    except Exception:
        app.logger.exception("Failed to retrieve records")
        return jsonify({
            "error": "Unable to retrieve student records"
        }), 500
if __name__ == "__main__":
    app.run(debug=True)