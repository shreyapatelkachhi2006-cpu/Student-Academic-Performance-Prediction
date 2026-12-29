import joblib
import pandas as pd

model = joblib.load("student_model.pkl")

def analyse(marks, attendance, daily_hours):
    values = [(marks, 100), (attendance, 100), (daily_hours, 24)]
    for value, maximum in values:
        if not isinstance(value, (int, float)) or not 0 <= value <= maximum:
            raise ValueError("Invalid input")

    student = pd.DataFrame([{
        "Previous_Scores": marks,
        "Attendance": attendance,
        "Hours_Studied": daily_hours * 7
    }])
    score = float(model.predict(student)[0])

    if score < 65:
        level = "Needs Improvement"
    elif score < 70:
        level = "Average"
    else:
        level = "Good"

    suggestions = []
    if attendance < 75:
        suggestions.append("Try to raise your attendance to at least 75%.")
    if daily_hours < 3:
        suggestions.append("Try to study a little more each day, aiming for 3 hours.")
    if marks < 60:
        suggestions.append("Revise the basics and practise previous papers.")
    if not suggestions:
        suggestions.append("Keep up your current routine.")

    warning = ""
    if marks < 50 or attendance < 60 or not 1/7 <= daily_hours <= 44/7:
        warning = "Inputs are outside the training data, so this estimate may be unreliable."

    return {"score": round(score, 1), "level": level,
            "suggestions": suggestions, "warning": warning}

if __name__ == "__main__":
    print(analyse(65, 70, 2))