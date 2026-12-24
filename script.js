
const today = getTodayKey();

// -------------------------
// DATE
// -------------------------

function getTodayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

document.querySelector("#current-date").textContent =
  new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

// -------------------------
// TÂCHES
// -------------------------

function showTasks() {
  const container = document.querySelector("#task-content");

  container.innerHTML = `
    <div class="panel">
      <div id="task-list"></div>

      <div class="add-task-area">
        <button id="add-task-button" type="button">+</button>

        <form id="task-form" class="hidden">
          <input
            type="text"
            id="task-input"
            placeholder="Nom de la tâche..."
            autocomplete="off"
          >

          <p class="subtask-form-heading">
            Sous-tâches (facultatif, 4 maximum)
          </p>

          <div id="subtask-inputs"></div>

          <button id="add-subtask-button" type="button">
            + Ajouter une sous-tâche
          </button>

          <button type="submit" class="validate-task-button">
            Créer la tâche
          </button>
        </form>
      </div>
    </div>
  `;

  const allTasks = JSON.parse(
    localStorage.getItem("tasksByDate")
  ) || {};

  if (!allTasks[today]) {
    allTasks[today] = [];
  }

  const list = document.querySelector("#task-list");
  const form = document.querySelector("#task-form");
  const taskInput = document.querySelector("#task-input");
  const subtaskInputs = document.querySelector("#subtask-inputs");
  const addButton = document.querySelector("#add-task-button");
  const addSubtaskButton = document.querySelector("#add-subtask-button");

  function saveTasks() {
    localStorage.setItem("tasksByDate", JSON.stringify(allTasks));
  }

  function renderTasks() {
    list.innerHTML = "";

    const tasks = allTasks[today];

    if (tasks.length === 0) {
      list.textContent = "Aucune tâche pour aujourd'hui.";
    }

    tasks.forEach(task => {
      const item = document.createElement("div");
      item.className = "task-item";

      const taskMain = document.createElement("div");
      taskMain.className = "task-main";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.done;

      checkbox.addEventListener("change", () => {
        task.done = checkbox.checked;
        saveTasks();
        renderTasks();
        showProgress();
      });

      const title = document.createElement("span");
      title.className = "task-title";
      title.textContent = task.title;

      if (task.done) {
        title.classList.add("completed-task");
      }

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "×";
      deleteButton.className = "delete-habit";
      deleteButton.type = "button";

      deleteButton.addEventListener("click", () => {
        allTasks[today] = allTasks[today].filter(
          currentTask => currentTask.id !== task.id
        );
        saveTasks();
        renderTasks();
        showProgress();
      });

      taskMain.append(checkbox, title, deleteButton);
      item.appendChild(taskMain);

      
if (task.subtasks && task.subtasks.length > 0) {
  const details = document.createElement("details");
  details.className = "subtask-details";

  const summary = document.createElement("summary");
  summary.textContent = `Voir les sous-tâches (${task.subtasks.length})`;

  const subtaskList = document.createElement("div");
  subtaskList.className = "subtask-list";

  task.subtasks.forEach(subtask => {
    const subtaskItem = document.createElement("label");
    subtaskItem.className = "subtask-item";

    const subCheckbox = document.createElement("input");
    subCheckbox.type = "checkbox";
    subCheckbox.checked = subtask.done;

    subCheckbox.addEventListener("change", () => {
      subtask.done = subCheckbox.checked;
      saveTasks();
    });

    const subText = document.createElement("span");
    subText.textContent = subtask.text;

    if (subtask.done) {
      subText.classList.add("completed-task");
    }

    subtaskItem.append(subCheckbox, subText);
    subtaskList.appendChild(subtaskItem);
  });

  details.append(summary, subtaskList);
  item.appendChild(details);
}


      list.appendChild(item);
    });
  }

  function addSubtaskInput() {
    if (subtaskInputs.children.length >= 4) return;

    const input = document.createElement("input");
    input.type = "text";
    input.className = "subtask-input";
    input.placeholder = `Sous-tâche ${subtaskInputs.children.length + 1}`;

    subtaskInputs.appendChild(input);

    if (subtaskInputs.children.length >= 4) {
      addSubtaskButton.classList.add("hidden");
    }

    input.focus();
  }

  addButton.addEventListener("click", () => {
    form.classList.toggle("hidden");

    if (!form.classList.contains("hidden")) {
      taskInput.focus();
    }
  });

  addSubtaskButton.addEventListener("click", addSubtaskInput);

  form.addEventListener("submit", event => {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) {
      taskInput.focus();
      return;
    }

    const subtasks = Array.from(
      subtaskInputs.querySelectorAll("input")
    )
      .map(input => input.value.trim())
      .filter(text => text !== "")
      .map(text => ({
        id: crypto.randomUUID(),
        text,
        done: false
      }));

    allTasks[today].push({
      id: crypto.randomUUID(),
      title,
      done: false,
      subtasks
    });

    saveTasks();

    taskInput.value = "";
    subtaskInputs.innerHTML = "";
    addSubtaskButton.classList.remove("hidden");
    form.classList.add("hidden");

    renderTasks();
    showProgress();
  });

  renderTasks();
}

showTasks();

// -------------------------
// HABITUDES
// -------------------------

function showHabits() {
  const container = document.querySelector("#habit-content");

  container.innerHTML = `
    <div class="panel">
      <div class="panel-heading">
        <span id="habit-count"></span>
      </div>

      <div id="habit-list"></div>

      <div class="add-habit-area">
        <button id="add-habit-button" type="button">+</button>

        <form id="habit-form" class="hidden">
          <input
            type="text"
            id="habit-input"
            placeholder="Nouvelle habitude..."
            autocomplete="off"
          >
          <button type="submit">Valider</button>
        </form>
      </div>
    </div>
  `;

  const habits = JSON.parse(localStorage.getItem("habits")) || [];
  const completed = JSON.parse(
    localStorage.getItem("completedHabits")
  ) || {};

  const list = document.querySelector("#habit-list");
  const count = document.querySelector("#habit-count");
  const form = document.querySelector("#habit-form");
  const input = document.querySelector("#habit-input");
  const addButton = document.querySelector("#add-habit-button");

  function saveHabits() {
    localStorage.setItem("habits", JSON.stringify(habits));
    localStorage.setItem("completedHabits", JSON.stringify(completed));
  }

  function renderHabits() {
    list.innerHTML = "";

    count.textContent =
      `${habits.length} habitude${habits.length > 1 ? "s" : ""}`;

    habits.forEach((habit, index) => {
      const item = document.createElement("div");
      item.className = "habit";

      const label = document.createElement("span");
      label.textContent = habit;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = completed[today]?.includes(index) || false;

      checkbox.addEventListener("change", () => {
        if (!completed[today]) {
          completed[today] = [];
        }

        if (checkbox.checked) {
          completed[today].push(index);
        } else {
          completed[today] = completed[today].filter(
            i => i !== index
          );
        }

        saveHabits();
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "×";
      deleteButton.className = "delete-habit";
      deleteButton.type = "button";

      deleteButton.addEventListener("click", () => {
        habits.splice(index, 1);

        Object.keys(completed).forEach(date => {
          completed[date] = (completed[date] || [])
            .filter(i => i !== index)
            .map(i => i > index ? i - 1 : i);
        });

        saveHabits();
        renderHabits();
      });

      item.append(label, checkbox, deleteButton);
      list.appendChild(item);
    });
  }

  addButton.addEventListener("click", () => {
    form.classList.toggle("hidden");

    if (!form.classList.contains("hidden")) {
      input.focus();
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    const name = input.value.trim();

    if (!name) return;

    habits.push(name);
    saveHabits();

    input.value = "";
    form.classList.add("hidden");

    renderHabits();
  });

  renderHabits();
}

showHabits();

 
// -------------------------
// PROGRESSION
// -------------------------

function showProgress() {
  const container = document.querySelector("#progress-content");

  const allTasks = JSON.parse(
    localStorage.getItem("tasksByDate")
  ) || {};

  // Trouver le lundi de la semaine actuelle
  const now = new Date();
  const monday = new Date(now);
  const day = (now.getDay() + 6) % 7;

  monday.setDate(now.getDate() - day);
  monday.setHours(0, 0, 0, 0);

  const weekDays = [];

  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const key =
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    const tasks = allTasks[key] || [];
    const total = tasks.length;
    const done = tasks.filter(task => task.done).length;

    const percentage = total > 0
      ? Math.round((done / total) * 100)
      : 0;

    weekDays.push({
      label: ["L", "M", "M", "J", "V", "S", "D"][i],
      percentage,
      total
    });
  }

  const todayProgress = weekDays[day];

  container.innerHTML = `
    <div class="panel">
      <div class="progress-summary">
        <div>
          <p>AUJOURD'HUI</p>
          <h3>${todayProgress.percentage}%</h3>
          <span>${todayProgress.total} tâche(s) prévue(s)</span>
        </div>
      </div>

      <div class="progress-chart">
        ${weekDays.map((item, index) => `
          <div class="progress-day">
            <span class="progress-value">${item.total > 0 ? item.percentage + "%" : "—"}</span>
            <div class="progress-bar-container">
              <div
                class="progress-bar"
                style="height: ${item.percentage}%"
              ></div>
            </div>
            <span class="progress-label">${item.label}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

showProgress();
// OBJECTIFS

function showGoals() {
  const container = document.querySelector("#goal-content");

  container.innerHTML = `
    <div class="panel">
      <div id="goal-list"></div>

      <button id="add-goal-button" type="button">+</button>

      <form id="goal-form" class="hidden">
        <input type="text" id="goal-title" placeholder="Nom de l'objectif...">
        <textarea id="goal-description" placeholder="Description de l'objectif..."></textarea>
        <label for="goal-deadline">Date limite</label>
        <input type="date" id="goal-deadline">
        <button type="submit">Créer l'objectif</button>
      </form>
    </div>
  `;

  const goals = JSON.parse(localStorage.getItem("goals")) || [];
  const list = document.querySelector("#goal-list");
  const form = document.querySelector("#goal-form");
  const addButton = document.querySelector("#add-goal-button");

  function renderGoals() {
  list.innerHTML = "";

  goals.forEach(goal => {
    const item = document.createElement("div");
    item.className = "goal-card";
    const deleteButton = document.createElement("button");
deleteButton.textContent = "×";
deleteButton.className = "delete-habit";
deleteButton.type = "button";

deleteButton.addEventListener("click", () => {
  const index = goals.findIndex(currentGoal => currentGoal.id === goal.id);
  if (index === -1) return;

  goals.splice(index, 1);
  localStorage.setItem("goals", JSON.stringify(goals));
  renderGoals();
});

    const total = goal.stages.length;
    const done = goal.stages.filter(stage => stage.done).length;
    const percentage = total > 0 ? Math.round((done / total) * 100) : 0;

    const deadline = goal.deadline
      ? new Date(goal.deadline + "T00:00:00").toLocaleDateString("fr-FR")
      : "Aucune date";

    item.innerHTML = `
      <div class="goal-card-header">
        <span class="goal-card-title"></span>
        <span class="goal-deadline">${deadline}</span>
      </div>

      <p class="goal-description"></p>

      <div class="goal-progress-info">
        <span>PROGRESSION</span>
        <span class="goal-percentage">${percentage}%</span>
      </div>

      <div class="goal-progress-bar">
        <div class="goal-progress-fill" style="width: ${percentage}%"></div>
      </div>

      <div class="goal-stages-toggle">
        <span>${done}/${total} étapes validées</span>
        <span>Gérer les étapes ↓</span>
      </div>
    `;

    item.querySelector(".goal-card-title").textContent = goal.title;
    item.querySelector(".goal-description").textContent = goal.description;
    const toggle = item.querySelector(".goal-stages-toggle");

const stagesContainer = document.createElement("div");
stagesContainer.className = "goal-stages";
stagesContainer.style.display = "none";

toggle.addEventListener("click", () => {
  const isHidden = stagesContainer.style.display === "none";
  stagesContainer.style.display = isHidden ? "block" : "none";

  goal.stagesOpen = !isHidden;

  toggle.querySelector("span:last-child").textContent =
    isHidden ? "Masquer les étapes ↑" : "Gérer les étapes ↓";
});

if (goal.stagesOpen) {
  stagesContainer.style.display = "block";
  toggle.querySelector("span:last-child").textContent = "Masquer les étapes ↑";
}

item.appendChild(stagesContainer);
item.querySelector(".goal-card-header").appendChild(deleteButton);
function saveGoals() {
  localStorage.setItem("goals", JSON.stringify(goals));
}

goal.stages.forEach((stage, index) => {
  const stageItem = document.createElement("div");
  stageItem.className = "goal-stage";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = stage.done;

  const label = document.createElement("span");
  label.textContent = stage.title;

  if (stage.done) {
    label.classList.add("completed-task");
  }

  checkbox.addEventListener("change", () => {
    stage.done = checkbox.checked;
    saveGoals();
    renderGoals();
  });

  stageItem.append(checkbox, label);
  stagesContainer.appendChild(stageItem);
});

const addStageButton = document.createElement("button");
addStageButton.type = "button";
addStageButton.textContent = "+ Ajouter une étape";
addStageButton.className = "add-stage-button";

addStageButton.addEventListener("click", () => {
  const title = prompt("Nom de l'étape :");

  if (!title || !title.trim()) return;

  goal.stages.push({
    id: crypto.randomUUID(),
    title: title.trim(),
    done: false
  });

  saveGoals();
  renderGoals();
});

stagesContainer.appendChild(addStageButton);

    list.appendChild(item);
  });
}

  addButton.addEventListener("click", () => {
  form.classList.toggle("hidden");

  if (!form.classList.contains("hidden")) {
    document.querySelector("#goal-title").focus();
  }
});

  form.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.querySelector("#goal-title").value.trim();
    const description = document.querySelector("#goal-description").value.trim();
    const deadline = document.querySelector("#goal-deadline").value;

    if (!title) return;

    goals.push({
      id: crypto.randomUUID(),
      title,
      description,
      deadline,
      stages: []
    });

    localStorage.setItem("goals", JSON.stringify(goals));

    form.reset();
    form.classList.add("hidden");
    renderGoals();
  });

  renderGoals();
}

showGoals();
// -------------------------
// NAVIGATION FOCUS
// -------------------------

const focusButton = document.querySelector("#open-focus-button");
const backButton = document.querySelector("#back-to-dashboard");
const focusPage = document.querySelector("#focus-page");

const dashboardElements = [
  document.querySelector("#tasks-section"),
  document.querySelector("#progress-section"),
  document.querySelector("#habits-section"),
  document.querySelector("#goals-section"),
  document.querySelector(".focus-entry"),
  document.querySelector("footer")
];

// Ouvrir FOCUS
focusButton.addEventListener("click", () => {
  dashboardElements.forEach(element => {
    element.classList.add("hidden");
  });

  focusPage.classList.remove("hidden");
});

// Retour au tableau de bord
backButton.addEventListener("click", () => {
  focusPage.classList.add("hidden");

  dashboardElements.forEach(element => {
    element.classList.remove("hidden");
  });
})
// -------------------------
// CRÉATION DES SESSIONS FOCUS
// -------------------------

const sessionForm = document.querySelector("#session-form");
const addSessionButton = document.querySelector("#add-session-button");
const actionContainer = document.querySelector("#session-actions");
const addActionButton = document.querySelector("#add-session-action");

// Afficher le formulaire
addSessionButton.addEventListener("click", () => {
  sessionForm.classList.toggle("hidden");

  if (!sessionForm.classList.contains("hidden")) {
    document.querySelector("#session-subject").focus();
  }
});

// Ajouter une action

addActionButton.addEventListener("click", () => {
  if (actionContainer.children.length >= 10) return;

  const actionRow = document.createElement("div");
  actionRow.className = "session-action-row";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "session-action-input";
  input.placeholder = `Action ${actionContainer.children.length + 1}`;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "×";
  deleteButton.className = "delete-session-action";

  deleteButton.addEventListener("click", () => {
    actionRow.remove();

    Array.from(actionContainer.children).forEach((row, index) => {
      row.querySelector("input").placeholder = `Action ${index + 1}`;
    });

    addActionButton.classList.remove("hidden");
  });

  actionRow.append(input, deleteButton);
  actionContainer.appendChild(actionRow);
  input.focus();

  if (actionContainer.children.length >= 10) {
    addActionButton.classList.add("hidden");
  }
});

// Démarrer une session
sessionForm.addEventListener("submit", event => {
  event.preventDefault();

  const subject = document.querySelector("#session-subject").value.trim();
  const duration = Number(document.querySelector("#session-duration").value);
  const description = document.querySelector("#session-description").value.trim();

  const actions = Array.from(
    actionContainer.querySelectorAll("input")
  )
    .map(input => input.value.trim())
    .filter(value => value !== "");

  if (!subject || !duration || duration < 1 || duration > 300) {
    alert("Indique une matière et une durée valide.");
    return;
  }

  const session = {
    id: crypto.randomUUID(),
    subject,
    duration,
    description,
    actions,
    startedAt: Date.now(),
    status: "active"
  };

    localStorage.setItem("activeFocusSession", JSON.stringify(session));

  sessionForm.reset();
  actionContainer.innerHTML = "";
  addActionButton.classList.remove("hidden");
  sessionForm.classList.add("hidden");

  renderActiveSession();

function updateFocusTimer() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  const timer = document.querySelector(".focus-timer");

  if (!session || !timer) return;

  const durationMs = session.duration * 60 * 1000;
  const elapsedMs = Date.now() - session.startedAt;
  const remainingMs = Math.max(0, durationMs - elapsedMs);

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  timer.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");
}


function updateFocusTimer() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  const timer = document.querySelector(".focus-timer");

  if (!session || !timer) return;

  const durationMs = session.duration * 60 * 1000;

  let elapsedMs = session.elapsedBeforePause || 0;

  if (session.status === "active") {
    elapsedMs += Date.now() - session.startedAt;
  }

  const remainingMs = Math.max(0, durationMs - elapsedMs);
  const totalSeconds = Math.ceil(remainingMs / 1000);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  timer.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");

  const pauseButton = document.querySelector("#pause-session-button");

  if (pauseButton) {
    pauseButton.textContent =
      session.status === "paused" ? "REPRENDRE" : "PAUSE";
  }

  if (remainingMs <= 0 && session.status === "active") {
    
function finishFocusSession() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  if (!session) return;

  let elapsedMs = session.elapsedBeforePause || 0;

  if (session.status === "active") {
    elapsedMs += Date.now() - session.startedAt;
  }

  session.actualDuration = Math.floor(elapsedMs / 1000);
  session.status = "completed";
  session.endedAt = Date.now();

  const history = JSON.parse(
    localStorage.getItem("focusHistory") || "[]"
  );

  history.push(session);

  localStorage.setItem("focusHistory", JSON.stringify(history));
  renderFocusStatistics();
  localStorage.removeItem("activeFocusSession");

  renderActiveSession();
  renderFocusSummary(session);
}

  }
}

function pauseOrResumeSession() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  if (!session) return;

  if (session.status === "active") {
    session.elapsedBeforePause =
      (session.elapsedBeforePause || 0) +
      (Date.now() - session.startedAt);

    session.status = "paused";
  } else {
    session.startedAt = Date.now();
    session.status = "active";
  }

  localStorage.setItem("activeFocusSession", JSON.stringify(session));
  updateFocusTimer();
}

function finishFocusSession() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  if (!session) return;

  let elapsedMs = session.elapsedBeforePause || 0;

  if (session.status === "active") {
    elapsedMs += Date.now() - session.startedAt;
  }

  session.actualDuration = Math.floor(elapsedMs / 1000);
  session.status = "completed";

  const history = JSON.parse(
    localStorage.getItem("focusHistory") || "[]"
  );

  history.push(session);

  localStorage.setItem("focusHistory", JSON.stringify(history));
  localStorage.removeItem("activeFocusSession");

  renderActiveSession();
}
function renderFocusSummary(session) {
  const container = document.querySelector("#focus-stats");

  const minutes = Math.floor(session.actualDuration / 60);
  const seconds = session.actualDuration % 60;

  const completedActions = session.actions.filter(action =>
    typeof action === "object" && action.done
  ).length;

  container.innerHTML = `
    <div class="panel focus-summary">
      <p class="focus-label">SESSION TERMINÉE</p>
      <h3 class="focus-subject"></h3>
      <p class="summary-time">${minutes} min ${seconds} sec</p>
      <p class="summary-actions">
        ${completedActions} / ${session.actions.length} actions accomplies
      </p>
      <button id="close-focus-summary">FERMER LE BILAN</button>
    </div>
  `;

  container.querySelector(".focus-subject").textContent = session.subject;

  document.querySelector("#close-focus-summary").addEventListener("click", () => {
    container.innerHTML = "";
  });
}

function connectFocusButtons() {
  const pauseButton = document.querySelector("#pause-session-button");
  const endButton = document.querySelector("#end-session-button");

  if (pauseButton) {
    pauseButton.addEventListener("click", pauseOrResumeSession);
  }

  if (endButton) {
    endButton.addEventListener("click", finishFocusSession);
  }
}

connectFocusButtons();
setInterval(updateFocusTimer, 250);
updateFocusTimer();


});

// -------------------------
// AFFICHAGE SESSION ACTIVE
// -------------------------

function renderActiveSession() {
  const container = document.querySelector("#active-session");

  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  if (!session) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = `
    <div class="panel active-focus-card">
      <p class="focus-label">SESSION EN COURS</p>
      <h3 class="focus-subject"></h3>
      <p class="focus-duration">Durée prévue : ${session.duration} min</p>
      <p class="focus-timer">--:--</p>

      <div class="focus-controls">
        <button id="pause-session-button">PAUSE</button>
        <button id="end-session-button">TERMINER</button>
      </div>

      <p class="focus-description"></p>
      <div class="focus-action-list"></div>
    </div>
  `;

  container.querySelector(".focus-subject").textContent = session.subject;
  container.querySelector(".focus-description").textContent = session.description;

  const actionList = container.querySelector(".focus-action-list");

  session.actions.forEach((action, index) => {
    const label = document.createElement("label");
    label.className = "focus-action";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = typeof action === "object" ? action.done : false;

    checkbox.addEventListener("change", () => {
      session.actions[index] = {
        text: typeof action === "object" ? action.text : action,
        done: checkbox.checked
      };

      localStorage.setItem("activeFocusSession", JSON.stringify(session));
    });

    const text = document.createElement("span");
    text.textContent = typeof action === "object" ? action.text : action;

    label.append(checkbox, text);
    actionList.appendChild(label);
  });

  connectFocusButtons();
  updateFocusTimer();
}


// -------------------------
// CHRONOMETRE
// -------------------------

function updateFocusTimer() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  const timer = document.querySelector(".focus-timer");

  if (!session || !timer) return;

  const durationMs = session.duration * 60 * 1000;

  let elapsedMs = session.elapsedBeforePause || 0;

  if (session.status === "active") {
    elapsedMs += Date.now() - session.startedAt;
  }

  const remainingMs = Math.max(0, durationMs - elapsedMs);
  const totalSeconds = Math.ceil(remainingMs / 1000);

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  timer.textContent =
    String(minutes).padStart(2, "0") + ":" +
    String(seconds).padStart(2, "0");

  const pauseButton = document.querySelector("#pause-session-button");

  if (pauseButton) {
    pauseButton.textContent =
      session.status === "paused" ? "REPRENDRE" : "PAUSE";
  }

  if (remainingMs <= 0 && session.status === "active") {
    finishFocusSession();
  }
}


// -------------------------
// PAUSE ET REPRISE
// -------------------------

function pauseOrResumeSession() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  if (!session) return;

  if (session.status === "active") {
    session.elapsedBeforePause =
      (session.elapsedBeforePause || 0) +
      (Date.now() - session.startedAt);

    session.status = "paused";
  } else {
    session.startedAt = Date.now();
    session.status = "active";
  }

  localStorage.setItem("activeFocusSession", JSON.stringify(session));
  updateFocusTimer();
}


// -------------------------
// FIN DE SESSION
// -------------------------

function finishFocusSession() {
  const session = JSON.parse(
    localStorage.getItem("activeFocusSession")
  );

  if (!session) return;

  let elapsedMs = session.elapsedBeforePause || 0;

  if (session.status === "active") {
    elapsedMs += Date.now() - session.startedAt;
  }

  session.actualDuration = Math.floor(elapsedMs / 1000);
  session.status = "completed";
  session.endedAt = Date.now();

  const history = JSON.parse(
    localStorage.getItem("focusHistory") || "[]"
  );

  history.push(session);

  localStorage.setItem("focusHistory", JSON.stringify(history));
  renderFocusStatistics();
  localStorage.removeItem("activeFocusSession");

  renderActiveSession();
  renderFocusSummary(session);
}


// -------------------------
// BILAN DE SESSION
// -------------------------

function renderFocusSummary(session) {
  const container = document.querySelector("#focus-stats");

  const minutes = Math.floor(session.actualDuration / 60);
  const seconds = session.actualDuration % 60;

  const completedActions = session.actions.filter(action =>
    typeof action === "object" && action.done
  ).length;

  container.innerHTML = `
    <div class="panel focus-summary">
      <p class="focus-label">SESSION TERMINÉE</p>
      <h3 class="focus-subject"></h3>
      <p class="summary-time">${minutes} min ${seconds} sec</p>
      <p class="summary-actions">
        ${completedActions} / ${session.actions.length} actions accomplies
      </p>
      <button id="close-focus-summary">FERMER LE BILAN</button>
    </div>
  `;

  container.querySelector(".focus-subject").textContent = session.subject;

  document.querySelector("#close-focus-summary").addEventListener("click", () => {
    container.innerHTML = "";
  });
}


// -------------------------
// CONNEXION DES BOUTONS
// -------------------------

function connectFocusButtons() {
  const pauseButton = document.querySelector("#pause-session-button");
  const endButton = document.querySelector("#end-session-button");

  if (pauseButton) {
    pauseButton.addEventListener("click", pauseOrResumeSession);
  }

  if (endButton) {
    endButton.addEventListener("click", finishFocusSession);
  }
}

// -------------------------
// STATISTIQUES FOCUS
// -------------------------

function showFocusDayDetails(dayStart) {
  const container = document.querySelector("#focus-day-details");

  const history = JSON.parse(
    localStorage.getItem("focusHistory") || "[]"
  );

  const nextDay = new Date(dayStart);
  nextDay.setDate(nextDay.getDate() + 1);

  const sessions = history.filter(session => {
    const date = session.endedAt || session.startedAt;

    return date >= dayStart.getTime() &&
           date < nextDay.getTime() &&
           typeof session.actualDuration === "number";
  });

  const totalSeconds = sessions.reduce(
    (total, session) => total + session.actualDuration, 0
  );

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (minutes > 0) {
      return `${minutes} min ${remainingSeconds} sec`;
    }

    return `${remainingSeconds} sec`;
  }

  container.classList.remove("hidden");

  const title = dayStart.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  container.innerHTML = `
    <p class="focus-detail-title">${title.toUpperCase()}</p>
    <p class="focus-detail-duration">
      ${formatTime(totalSeconds)} · ${sessions.length} session(s)
    </p>
    <div id="focus-detail-list"></div>
  `;

  const list = container.querySelector("#focus-detail-list");

  if (sessions.length === 0) {
    list.textContent = "Aucune session ce jour-là.";
    return;
  }

  sessions.forEach(session => {
    const item = document.createElement("div");
    item.className = "focus-detail-session";

    const subject = document.createElement("span");
    subject.className = "focus-detail-subject";
    subject.textContent = session.subject;

    const duration = document.createElement("span");
    duration.className = "focus-detail-duration";
    duration.textContent = formatTime(session.actualDuration);

    item.append(subject, duration);
    list.appendChild(item);
  });
}

function renderFocusStatistics() {
  const history = JSON.parse(
    localStorage.getItem("focusHistory") || "[]"
  );

  const now = new Date();

  // Début de la journée
const todayStart = new Date(now);
todayStart.setHours(0, 0, 0, 0);

const tomorrowStart = new Date(todayStart);
tomorrowStart.setDate(tomorrowStart.getDate() + 1);

// Début de la semaine (lundi)
const weekStart = new Date(todayStart);
const day = weekStart.getDay();
const difference = day === 0 ? 6 : day - 1;
weekStart.setDate(weekStart.getDate() - difference);

// Sessions enregistrées
const validSessions = history.filter(session =>
  typeof session.actualDuration === "number"
);

// Sessions du jour
const todaySessions = validSessions.filter(session => {
  const date = session.endedAt || session.startedAt;

  return date >= todayStart.getTime() &&
         date < tomorrowStart.getTime();
});

// Sessions de la semaine
const weekSessions = validSessions.filter(session => {
  const date = session.endedAt || session.startedAt;

  return date >= weekStart.getTime();
});

// Temps total
const todaySeconds = todaySessions.reduce(
  (total, session) => total + session.actualDuration, 0
);

const weekSeconds = weekSessions.reduce(
  (total, session) => total + session.actualDuration, 0
);

  // Moyenne sur 7 jours
  const averageSeconds = weekSeconds / 7;

// GRAPHIQUE HEBDOMADAIRE

const chartContainer = document.querySelector("#focus-chart-bars");

const dayNames = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];

const dailyTotals = [];

for (let i = 0; i < 7; i++) {
  const dayStart = new Date(weekStart);
  dayStart.setDate(weekStart.getDate() + i);

  const nextDay = new Date(dayStart);
  nextDay.setDate(dayStart.getDate() + 1);

  const total = validSessions
    .filter(session => {
      const date = session.endedAt || session.startedAt;

      return date >= dayStart.getTime() &&
             date < nextDay.getTime();
    })
    .reduce((sum, session) => sum + session.actualDuration, 0);

  dailyTotals.push(total);
}
const chartTotal = document.querySelector("#focus-chart-total");

chartTotal.textContent =
  "TOTAL : " + formatTime(weekSeconds);

const maxSeconds = Math.max(...dailyTotals, 60);

chartContainer.innerHTML = "";

dailyTotals.forEach((seconds, index) => {
  const height = (seconds / maxSeconds) * 100;

  const dayStart = new Date(weekStart);
  dayStart.setDate(weekStart.getDate() + index);

  const isToday = dayStart.toDateString() === now.toDateString();

  const day = document.createElement("div");
  day.className = "focus-chart-day" + (isToday ? " today" : "");

  const value = document.createElement("span");
  value.className = "focus-chart-value";
  value.textContent = seconds < 60
  ? Math.floor(seconds) + " sec"
  : Math.floor(seconds / 60) + " min";

  const barContainer = document.createElement("div");
  barContainer.className = "focus-chart-bar-container";

  const bar = document.createElement("div");
  bar.className = "focus-chart-bar";
  bar.style.height = Math.max(height, 3) + "%";
  bar.style.cursor = "pointer";

bar.addEventListener("click", () => {
  const details = document.querySelector("#focus-day-details");

  if (
    !details.classList.contains("hidden") &&
    details.dataset.selectedDay === dayStart.toDateString()
  ) {
    details.classList.add("hidden");
    details.dataset.selectedDay = "";
  } else {
    showFocusDayDetails(dayStart);
    details.dataset.selectedDay = dayStart.toDateString();
  }
});

  const label = document.createElement("span");
  label.className = "focus-chart-label";
  label.textContent = dayNames[index];

  barContainer.appendChild(bar);
  day.append(value, barContainer, label);
  chartContainer.appendChild(day);
});


  function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0) {
    return `${hours} h ${remainingMinutes} min`;
  }

  if (minutes > 0) {
    return `${minutes} min`;
  }

  return `${Math.floor(seconds)} sec`;
}

  document.querySelector("#focus-today").textContent =
    formatTime(todaySeconds);

  document.querySelector("#focus-week").textContent =
    formatTime(weekSeconds);

  document.querySelector("#focus-average").textContent =
    formatTime(averageSeconds);

  document.querySelector("#focus-sessions").textContent =
    weekSessions.length;
}


// -------------------------
// LANCEMENT
// -------------------------

renderActiveSession();

setInterval(updateFocusTimer, 250);
updateFocusTimer();
renderFocusStatistics();
