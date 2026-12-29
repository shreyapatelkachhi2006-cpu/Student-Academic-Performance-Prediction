import sqlite3
from predict import analyse

def connect():
    conn = sqlite3.connect("students.db")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            marks REAL CHECK (marks BETWEEN 0 AND 100),
            attendance REAL CHECK (attendance BETWEEN 0 AND 100),
            daily_hours REAL CHECK (daily_hours BETWEEN 0 AND 24),
            score REAL,
            level TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    return conn

def save_record(name, marks, attendance, daily_hours):
    result = analyse(marks, attendance, daily_hours)
    conn = connect()
    with conn:
        conn.execute(
            "INSERT INTO records (name, marks, attendance, daily_hours, score, level) "
            "VALUES (?, ?, ?, ?, ?, ?)",
            (name, marks, attendance, daily_hours, result["score"], result["level"])
        )
    conn.close()
    return result

def get_records():
    conn = connect()
    rows = conn.execute("SELECT * FROM records").fetchall()
    conn.close()
    return rows

if __name__ == "__main__":
    save_record("Test Student", 65, 70, 2)
    for row in get_records():
        print(row)