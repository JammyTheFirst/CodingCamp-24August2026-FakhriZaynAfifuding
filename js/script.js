const DEFAULT_TASKS = [
    {
        id: crypto.randomUUID(),
        text: "Study Japanese",
        done: false
    },
    {
        id: crypto.randomUUID(),
        text: "Do Homework",
        done: false
    },
    {
        id: crypto.randomUUID(),
        text: "Study English",
        done: false
    },
    {
        id: crypto.randomUUID(),
        text: "Study Basis Data",
        done: false
    },
    {
        id: crypto.randomUUID(),
        text: "Programming",
        done: false
    }
];

const DEFAULT_LINKS = [
    {
        id: crypto.randomUUID(),
        name: "Google",
        url: "https://www.google.com"
    },
    {
        id: crypto.randomUUID(),
        name: "YouTube",
        url: "https://www.youtube.com"
    },
    {
        id: crypto.randomUUID(),
        name: "GitHub",
        url: "https://github.com"
    }
];

//data

let tasks = loadData("todoTasks", DEFAULT_TASKS);
let quickLinks = loadData("quickLinks", DEFAULT_LINKS);

let userName =
    localStorage.getItem("dashboardName") || "";

let timerMinutes =
    Number(localStorage.getItem("timerMinutes")) || 25;

let remainingSeconds = timerMinutes * 60;
let timerInterval = null;

//elements

const greeting =
    document.getElementById("greeting");

const date =
    document.getElementById("date");

const clock =
    document.getElementById("clock");

const themeToggle =
    document.getElementById("themeToggle");

const timerDisplay =
    document.getElementById("timerDisplay");

const timerMinutesInput =
    document.getElementById("timerMinutes");

const taskForm =
    document.getElementById("taskForm");

const taskInput =
    document.getElementById("taskInput");

const taskList =
    document.getElementById("taskList");

const taskCount =
    document.getElementById("taskCount");

const linksList =
    document.getElementById("linksList");

const addLinkButton =
    document.getElementById("addLinkButton");

const linkModal =
    document.getElementById("linkModal");

const closeModal =
    document.getElementById("closeModal");

const linkForm =
    document.getElementById("linkForm");

const linkName =
    document.getElementById("linkName");

const linkUrl =
    document.getElementById("linkUrl");

const nameButton =
    document.getElementById("nameButton");

//localstorage

function loadData(key, fallback) {
    try {
        const saved =
            JSON.parse(localStorage.getItem(key));

        if (Array.isArray(saved) && saved.length) {
            return saved;
        }

        return fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(
        key,
        JSON.stringify(data)
    );
}

//clock&greeting

function updateClock() {
    const now = new Date();

    clock.textContent =
        now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });

    date.textContent =
        now.toLocaleDateString([], {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    const hour = now.getHours();

    let greetingText;

    if (hour >= 5 && hour < 12) {
        greetingText = "Good Morning";
    } else if (hour >= 12 && hour < 18) {
        greetingText = "Good Afternoon";
    } else if (hour >= 18 && hour < 22) {
        greetingText = "Good Evening";
    } else {
        greetingText = "Good Night";
    }

    if (userName) {
        greeting.textContent =
            `${greetingText}, ${userName}!`;
    } else {
        greeting.textContent =
            `${greetingText}!`;
    }
}

//pomodoro timer

function updateTimerDisplay() {
    const minutes =
        Math.floor(remainingSeconds / 60);

    const seconds =
        remainingSeconds % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startTimer() {
    if (timerInterval) {
        return;
    }

    timerInterval = setInterval(() => {

        if (remainingSeconds <= 0) {
            stopTimer();

            alert(
                "Focus session complete! Great job."
            );

            return;
        }

        remainingSeconds--;

        updateTimerDisplay();

    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    stopTimer();

    remainingSeconds =
        timerMinutes * 60;

    updateTimerDisplay();
}

function setTimer() {
    const value =
        Number(timerMinutesInput.value);

    if (
        !Number.isInteger(value) ||
        value < 1 ||
        value > 120
    ) {
        alert(
            "Please choose a timer between 1 and 120 minutes."
        );

        return;
    }

    timerMinutes = value;

    localStorage.setItem(
        "timerMinutes",
        String(timerMinutes)
    );

    resetTimer();
}

//to-do list

function renderTasks() {
    taskList.innerHTML = "";

    const completed =
        tasks.filter(task => task.done).length;

    taskCount.textContent =
        `${completed}/${tasks.length} done`;

    if (!tasks.length) {
        taskList.innerHTML =
            `<li class="empty">
                No tasks yet. Add something you want to accomplish.
            </li>`;

        return;
    }

    tasks.forEach(task => {

        const li =
            document.createElement("li");

        li.className =
            `task-item${task.done ? " done" : ""}`;

        const checkbox =
            document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.done;

        checkbox.addEventListener(
            "change",
            () => toggleTask(task.id)
        );

        const text =
            document.createElement("span");

        text.className = "task-text";
        text.textContent = task.text;

        const actions =
            document.createElement("div");

        actions.className =
            "task-actions";

        const editButton =
            document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";

        editButton.addEventListener(
            "click",
            () => editTask(task.id)
        );

        const deleteButton =
            document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener(
            "click",
            () => deleteTask(task.id)
        );

        actions.append(
            editButton,
            deleteButton
        );

        li.append(
            checkbox,
            text,
            actions
        );

        taskList.appendChild(li);
    });
}

function addTask(event) {
    event.preventDefault();

    const text =
        taskInput.value.trim();

    if (!text) {
        return;
    }

    tasks.push({
        id: crypto.randomUUID(),
        text: text,
        done: false
    });

    saveData(
        "todoTasks",
        tasks
    );

    taskInput.value = "";

    renderTasks();
}

function editTask(id) {
    const task =
        tasks.find(item => item.id === id);

    if (!task) {
        return;
    }

    const updatedText =
        prompt(
            "Edit task:",
            task.text
        );

    if (!updatedText) {
        return;
    }

    const cleanText =
        updatedText.trim();

    if (!cleanText) {
        return;
    }

    task.text = cleanText;

    saveData(
        "todoTasks",
        tasks
    );

    renderTasks();
}

function toggleTask(id) {
    const task =
        tasks.find(item => item.id === id);

    if (!task) {
        return;
    }

    task.done = !task.done;

    saveData(
        "todoTasks",
        tasks
    );

    renderTasks();
}

function deleteTask(id) {
    tasks =
        tasks.filter(
            task => task.id !== id
        );

    saveData(
        "todoTasks",
        tasks
    );

    renderTasks();
}

//quick links

function renderLinks() {
    linksList.innerHTML = "";

    if (!quickLinks.length) {
        linksList.innerHTML =
            `<p class="empty">
                No quick links yet. Add your favorite websites.
            </p>`;

        return;
    }

    quickLinks.forEach(link => {

        const wrapper =
            document.createElement("div");

        wrapper.className =
            "quick-link-wrapper";

        const anchor =
            document.createElement("a");

        anchor.href = link.url;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";

        anchor.className =
            "quick-link";

        anchor.textContent =
            link.name;

        const deleteButton =
            document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className =
            "delete-link";

        deleteButton.textContent = "×";

        deleteButton.addEventListener(
            "click",
            () => deleteLink(link.id)
        );

        wrapper.append(
            anchor,
            deleteButton
        );

        linksList.appendChild(wrapper);
    });
}

function openLinkModal() {
    linkModal.classList.remove("hidden");

    linkName.focus();
}

function closeLinkModal() {
    linkModal.classList.add("hidden");

    linkForm.reset();
}

function addQuickLink(event) {
    event.preventDefault();

    let url =
        linkUrl.value.trim();

    if (!/^https?:\/\//i.test(url)) {
        url = `https://${url}`;
    }

    quickLinks.push({
        id: crypto.randomUUID(),
        name: linkName.value.trim(),
        url: url
    });

    saveData(
        "quickLinks",
        quickLinks
    );

    renderLinks();

    closeLinkModal();
}

function deleteLink(id) {
    quickLinks =
        quickLinks.filter(
            link => link.id !== id
        );

    saveData(
        "quickLinks",
        quickLinks
    );

    renderLinks();
}

//custom name

function changeName() {
    const name =
        prompt(
            "What name should appear in your greeting?",
            userName
        );

    if (name === null) {
        return;
    }

    userName = name.trim();

    localStorage.setItem(
        "dashboardName",
        userName
    );

    updateClock();
}

//light or dark mode

function applyTheme() {
    const savedTheme =
        localStorage.getItem("theme") || "light";

    document.body.classList.toggle(
        "dark",
        savedTheme === "dark"
    );

    themeToggle.textContent =
        savedTheme === "dark"
            ? "☀️"
            : "🌙";
}

function toggleTheme() {
    const isDark =
        document.body.classList.toggle("dark");

    localStorage.setItem(
        "theme",
        isDark ? "dark" : "light"
    );

    themeToggle.textContent =
        isDark ? "☀️" : "🌙";
}

//event listeners

document
    .getElementById("startTimer")
    .addEventListener(
        "click",
        startTimer
    );

document
    .getElementById("stopTimer")
    .addEventListener(
        "click",
        stopTimer
    );

document
    .getElementById("resetTimer")
    .addEventListener(
        "click",
        resetTimer
    );

document
    .getElementById("setTimer")
    .addEventListener(
        "click",
        setTimer
    );

taskForm.addEventListener(
    "submit",
    addTask
);

addLinkButton.addEventListener(
    "click",
    openLinkModal
);

closeModal.addEventListener(
    "click",
    closeLinkModal
);

linkForm.addEventListener(
    "submit",
    addQuickLink
);

linkModal.addEventListener(
    "click",
    event => {
        if (event.target === linkModal) {
            closeLinkModal();
        }
    }
);

nameButton.addEventListener(
    "click",
    changeName
);

themeToggle.addEventListener(
    "click",
    toggleTheme
);

//initial setup

timerMinutesInput.value =
    timerMinutes;

applyTheme();
updateClock();
updateTimerDisplay();
renderTasks();
renderLinks();

setInterval(
    updateClock,
    1000
);