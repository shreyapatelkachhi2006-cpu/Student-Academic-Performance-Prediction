from predict import analyse

tests = [
    ("T1 Normal student", (65, 70, 2), "Needs Improvement"),
    ("T2 Strong student", (100, 100, 6), "Good"),
    ("T3 Weak student", (50, 60, 1), "Needs Improvement"),
    ("T4 Attendance 150", (65, 150, 2), "Rejected"),
    ("T5 Negative marks", (-5, 70, 2), "Rejected"),
    ("T6 Empty input", (None, 70, 2), "Rejected"),
]

for name, inputs, expected in tests:
    try:
        actual = analyse(*inputs)["level"]
    except ValueError:
        actual = "Rejected"
    status = "PASS" if actual == expected else "FAIL"
    print(name, "| expected:", expected, "| actual:", actual, "|", status)

 
import unittest
from app import app

class BackendAPITests(unittest.TestCase):

    def setUp(self):
        self.client = app.test_client()

    def test_predict_api(self):
        response = self.client.post("/predict", json={
            "name": "Test Student",
            "marks": 65,
            "attendance": 70,
            "daily_hours": 2
        })

        self.assertEqual(response.status_code, 200)

        data = response.get_json()

        self.assertIn("score", data)
        self.assertIn("level", data)
        self.assertIn("suggestions", data)
        self.assertIn("warning", data)

    def test_records_api(self):
        response = self.client.get("/records")

        self.assertEqual(response.status_code, 200)
        self.assertIsInstance(response.get_json(), list)

    def test_invalid_predict(self):
        response = self.client.post("/predict", json={})

        self.assertEqual(response.status_code, 400)

if __name__ == "__main__":
    unittest.main()   