
// 1. WELCOME PAGE AND LOGIN

const getStartedBtn = document.getElementById("getStartedBtn");
const loginPage = document.getElementById("loginPage");
const loginForm = document.getElementById("loginForm");

if (getStartedBtn) {
    getStartedBtn.addEventListener("click", function () {
        document.querySelector(".welcome-page").style.display = "none";
        loginPage.style.display = "flex";
    });
}

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const error = document.getElementById("loginError");

        if (!email || password.length < 4) {
            error.textContent = "Please enter a valid email and password.";
            return;
        }

        error.textContent = "";
        window.location.href = "student.html";
    });
}

// 2. STUDENT FORM AND BACKEND CONNECTION

const studentForm = document.getElementById("studentForm");

if (studentForm) {
    studentForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();
        const marks = Number(document.getElementById("marks").value);
        const attendance = Number(document.getElementById("attendance").value);
        const daily_hours = Number(document.getElementById("hours").value);
        const error = document.getElementById("formError");
        const submitButton = studentForm.querySelector('button[type="submit"]');

        error.textContent = "";

        if (!name || 
            document.getElementById("marks").value === "" ||
            document.getElementById("attendance").value === "" ||
            document.getElementById("hours").value === "") {
            error.textContent = "Please fill in all the fields.";
            return;
        }

        if (
            marks < 0 || marks > 100 ||
            attendance < 0 || attendance > 100 ||
            daily_hours < 0 || daily_hours > 24
        ) {
            error.textContent = "Please enter values within the allowed ranges.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Analysing...";

        try {
            const response = await fetch("https://student-academic-performance-prediction-m5k8.onrender.com/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    marks: marks,
                    attendance: attendance,
                    daily_hours: daily_hours
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Unable to analyse performance.");
            }

            sessionStorage.setItem("studentResult", JSON.stringify({
                name: name,
                marks: marks,
                attendance: attendance,
                daily_hours: daily_hours,
                result: data
            }));

            window.location.href = "result.html";

        } catch (err) {
            error.textContent = err.message === "Failed to fetch"
                ? "Backend is not responding. Please start the Flask server."
                : err.message;

            submitButton.disabled = false;
            submitButton.textContent = "Analyse My Performance →";
        }
    });
}

// 3. DISPLAY PERFORMANCE RESULT

const resultScore = document.getElementById("resultScore");

if (resultScore) {
    const savedData = sessionStorage.getItem("studentResult");

    if (!savedData) {
        document.getElementById("resultError").textContent =
            "No analysis found. Please submit your details first.";
    } else {
        const saved = JSON.parse(savedData);
        const data = saved.result;

        document.getElementById("resultName").textContent = saved.name;
        resultScore.textContent = data.score;
        document.getElementById("resultMarks").textContent = saved.marks + "%";
        document.getElementById("resultAttendance").textContent = saved.attendance + "%";
        document.getElementById("resultHours").textContent = saved.daily_hours;

        const levelElement = document.getElementById("resultLevel");
        levelElement.textContent = data.level;

        levelElement.className = "level";

        if (data.level === "Good") {
            levelElement.classList.add("good");
        } else if (data.level === "Average") {
            levelElement.classList.add("average");
        } else {
            levelElement.classList.add("needs");
        }

        const suggestionList = document.getElementById("suggestionList");
        suggestionList.innerHTML = "";

        if (Array.isArray(data.suggestions)) {
            data.suggestions.forEach(function (suggestion) {
                const item = document.createElement("li");
                item.textContent = suggestion;
                suggestionList.appendChild(item);
            });
        }

        document.getElementById("resultWarning").textContent =
            data.warning || "";
    }
}
// Academic Indicators Chart
if (document.getElementById("marksBar")) {
    const saved = JSON.parse(
        sessionStorage.getItem("studentResult") || "null"
    );

    if (saved) {
        document.getElementById("marksBar").style.width =
            saved.marks + "%";

        document.getElementById("attendanceBar").style.width =
            saved.attendance + "%";

        document.getElementById("marksChartValue").textContent =
            saved.marks + "%";

        document.getElementById("attendanceChartValue").textContent =
            saved.attendance + "%";
    }
}
fetch("https://student-academic-performance-prediction-m5k8.onrender.com/records")
    .then(response => response.json())
    .then(records => {
        const historyList = document.getElementById("historyList");

        historyList.innerHTML = "";

        records.reverse().forEach(record => {
            const item = document.createElement("div");
            item.className = "history-item";

            item.innerHTML = `
                <h3>${record.name}</h3>
                <p>Marks: ${record.marks}
                <p>Attendance: ${record.attendance}%</p>
                <p>Study Hours: ${record.daily_hours}</p>
                <p>Performance Score: ${record.score}</p>
                <p>Level: ${record.level}</p>
            `;

            historyList.appendChild(item);
        });
    })
    .catch(error => {
        document.getElementById("historyList").textContent =
            "Unable to load analysis history.";
    });
