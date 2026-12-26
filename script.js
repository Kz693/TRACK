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
            renderTasks();
            showProgress();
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
        showRegularity();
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
        showRegularity();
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
    showRegularity();

    input.value = "";
    form.classList.add("hidden");

    renderHabits();
  });

  renderHabits();
}

showHabits();

// -------------------------
// RÉGULARITÉ DES HABITUDES
// -------------------------

function showRegularity() {
  const container = document.querySelector("#regularity-chart");

  const habits = JSON.parse(
    localStorage.getItem("habits")
  ) || [];

  const completed = JSON.parse(
    localStorage.getItem("completedHabits")
  ) || {};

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

    const completedIndexes = completed[key] || [];
    const done = completedIndexes.length;
    const total = habits.length;

    const percentage = total > 0
      ? Math.round((done / total) * 100)
      : 0;

    weekDays.push({
      key,
      label: ["L", "M", "M", "J", "V", "S", "D"][i],
      percentage,
      total,
      done,
      completedIndexes
    });
  }

  const todayData = weekDays[day];

  container.innerHTML = `
    <div class="panel">
      <div class="progress-summary">
        <div>
          <p>AUJOURD'HUI</p>
          <h3>${todayData.percentage}%</h3>
          <span>${todayData.done}/${todayData.total} habitudes validées</span>
        </div>
      </div>

      <div class="progress-chart">
        ${weekDays.map((item, index) => `
          <div class="progress-day" data-day="${index}" style="cursor:pointer">
            <span class="progress-value">
              ${item.total > 0 ? item.percentage + "%" : "—"}
            </span>
            <div class="progress-bar-container">
              <div
                class="progress-bar regularity-bar"
                style="height: ${item.percentage}%"
              ></div>
            </div>
            <span class="progress-label">${item.label}</span>
          </div>
        `).join("")}
      </div>

      <div id="regularity-day-details"></div>
    </div>
  `;

  const details = container.querySelector("#regularity-day-details");

  function showDayDetails(index) {
    const selectedDay = weekDays[index];
    const completedIndexes = selectedDay.completedIndexes;

    details.innerHTML = `
      <div class="day-details">
        <h3>${["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"][index]}</h3>
        <p>${selectedDay.done}/${selectedDay.total} habitudes validées</p>
        <div class="day-habit-list"></div>
      </div>
    `;

    const habitList = details.querySelector(".day-habit-list");

    if (habits.length === 0) {
      habitList.textContent = "Aucune habitude enregistrée.";
      return;
    }

    habits.forEach((habit, habitIndex) => {
      const row = document.createElement("div");
      row.className = "day-task";

      const isDone = completedIndexes.includes(habitIndex);

      const status = document.createElement("span");
      status.textContent = isDone ? "✓" : "○";
      status.className = isDone ? "task-done" : "task-pending";

      const title = document.createElement("span");
      title.textContent = habit;

      if (isDone) {
        title.classList.add("completed-task");
      }

      row.append(status, title);
      habitList.appendChild(row);
    });
  }

  let selectedDay = null;

  container.querySelectorAll(".progress-day").forEach(element => {
    element.addEventListener("click", () => {
      const index = Number(element.dataset.day);

      if (selectedDay === index) {
        selectedDay = null;
        details.innerHTML = "";
      } else {
        selectedDay = index;
        showDayDetails(index);
      }
    });
  });
}

showRegularity();

// -------------------------
// PROGRESSION
// -------------------------

function showProgress() {
  const container = document.querySelector("#progress-content");

  const allTasks = JSON.parse(
    localStorage.getItem("tasksByDate")
  ) || {};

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
      key,
      label: ["L", "M", "M", "J", "V", "S", "D"][i],
      percentage,
      total,
      done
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
          <div class="progress-day" data-day="${index}" style="cursor:pointer">
            <span class="progress-value">
              ${item.total > 0 ? item.percentage + "%" : "—"}
            </span>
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

      <div id="progress-day-details"></div>
    </div>
  `;

  const details = container.querySelector("#progress-day-details");

  function showDayDetails(index) {
    const selectedDay = weekDays[index];
    const tasks = allTasks[selectedDay.key] || [];

    details.innerHTML = `
      <div class="day-details">
        <h3>${["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"][index]}</h3>
        <p>${selectedDay.done}/${selectedDay.total} tâches terminées</p>
        <div class="day-task-list"></div>
      </div>
    `;

    const taskList = details.querySelector(".day-task-list");

    if (tasks.length === 0) {
      taskList.textContent = "Aucune tâche prévue ce jour.";
      return;
    }

    tasks.forEach(task => {
      const row = document.createElement("div");
      row.className = "day-task";

      const status = document.createElement("span");
      status.textContent = task.done ? "✓" : "○";
      status.className = task.done ? "task-done" : "task-pending";

      const title = document.createElement("span");
      title.textContent = task.title;

      if (task.done) {
        title.classList.add("completed-task");
      }

      row.append(status, title);
      taskList.appendChild(row);
    });
  }

  let selectedDay = null;

  container.querySelectorAll(".progress-day").forEach(element => {
    element.addEventListener("click", () => {
      const index = Number(element.dataset.day);

      if (selectedDay === index) {
        selectedDay = null;
        details.innerHTML = "";
      } else {
        selectedDay = index;
        showDayDetails(index);
      }
    });
  });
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

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "×";
        deleteButton.className = "delete-stage";

        deleteButton.addEventListener("click", () => {
          goal.stages.splice(index, 1);
          saveGoals();
          renderGoals();
        });

        stageItem.append(checkbox, label, deleteButton);
        stagesContainer.appendChild(stageItem);
      });

      const addStageButton = document.createElement("button");
      addStageButton.type = "button";
      addStageButton.textContent = "+ Ajouter une étape";
      addStageButton.className = "add-stage-button";

      const stageForm = document.createElement("form");
      stageForm.className = "stage-form hidden";

      const stageInput = document.createElement("input");
      stageInput.type = "text";
      stageInput.placeholder = "Nom de la sous-étape...";
      stageInput.className = "stage-input";
      stageInput.required = true;

      const stageActions = document.createElement("div");
      stageActions.className = "stage-actions";

      const confirmStageButton = document.createElement("button");
      confirmStageButton.type = "submit";
      confirmStageButton.textContent = "Ajouter";
      confirmStageButton.className = "stage-confirm-button";

      const cancelStageButton = document.createElement("button");
      cancelStageButton.type = "button";
      cancelStageButton.textContent = "Annuler";
      cancelStageButton.className = "stage-cancel-button";

      stageActions.append(confirmStageButton, cancelStageButton);
      stageForm.append(stageInput, stageActions);

      addStageButton.addEventListener("click", () => {
        stageForm.classList.toggle("hidden");

        if (!stageForm.classList.contains("hidden")) {
          stageInput.focus();
        }
      });

      cancelStageButton.addEventListener("click", () => {
        stageForm.reset();
        stageForm.classList.add("hidden");
      });

      stageForm.addEventListener("submit", event => {
        event.preventDefault();

        const title = stageInput.value.trim();
        if (!title) return;

        goal.stages.push({
          id: crypto.randomUUID(),
          title,
          done: false
        });

        saveGoals();
        renderGoals();
      });

      stagesContainer.append(addStageButton, stageForm);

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
  document.querySelector(".navigation-buttons"),
  document.querySelector("#tasks-section"),
  document.querySelector("#progress-section"),
  document.querySelector("#habits-section"),
  document.querySelector("#regularity-section"),
  document.querySelector("#goals-section"),
  document.querySelector("footer")
];

// Ouvrir FOCUS
focusButton.addEventListener("click", () => {
  dashboardElements.forEach(element => {
    if (element) element.classList.add("hidden");
  });

  focusPage.classList.remove("hidden");
});

// Retour au tableau de bord
backButton.addEventListener("click", () => {
  focusPage.classList.add("hidden");

  dashboardElements.forEach(element => {
    if (element) element.classList.remove("hidden");
  });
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
        <button id="pause-session-button" type="button">PAUSE</button>
        <button id="end-session-button" type="button">TERMINER</button>
      </div>

      <p class="focus-description"></p>
      <div class="focus-action-list"></div>
    </div>
  `;

  container.querySelector(".focus-subject").textContent = session.subject;
  container.querySelector(".focus-description").textContent =
    session.description || "";

  const actionList = container.querySelector(".focus-action-list");

  (session.actions || []).forEach((action, index) => {
    const label = document.createElement("label");
    label.className = "focus-action";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked =
      typeof action === "object" ? action.done : false;

    checkbox.addEventListener("change", () => {
      const currentSession = JSON.parse(
        localStorage.getItem("activeFocusSession")
      );

      if (!currentSession) return;

      const currentAction = currentSession.actions[index];

      currentSession.actions[index] = {
        text:
          typeof currentAction === "object"
            ? currentAction.text
            : currentAction,
        done: checkbox.checked
      };

      localStorage.setItem(
        "activeFocusSession",
        JSON.stringify(currentSession)
      );
    });

    const text = document.createElement("span");
    text.textContent =
      typeof action === "object" ? action.text : action;

    label.append(checkbox, text);
    actionList.appendChild(label);
  });

  connectFocusButtons();
  updateFocusTimer();
}

// -------------------------
// CHRONOMÈTRE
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

  localStorage.setItem(
    "activeFocusSession",
    JSON.stringify(session)
  );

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
  localStorage.removeItem("activeFocusSession");

  renderActiveSession();
  renderFocusStatistics();
  renderFocusSummary(session);
}

// -------------------------
// BILAN DE SESSION
// -------------------------

function renderFocusSummary(session) {
  const container = document.querySelector("#focus-stats");

  const minutes = Math.floor(session.actualDuration / 60);
  const seconds = session.actualDuration % 60;

  const completedActions = (session.actions || []).filter(action =>
    typeof action === "object" && action.done
  ).length;

  container.innerHTML = `
    <div class="panel focus-summary">
      <p class="focus-label">SESSION TERMINÉE</p>
      <h3 class="focus-subject"></h3>
      <p class="summary-time">${minutes} min ${seconds} sec</p>
      <p class="summary-actions">
        ${completedActions} / ${(session.actions || []).length} actions accomplies
      </p>
      <button id="close-focus-summary" type="button">FERMER LE BILAN</button>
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
    (total, session) => total + session.actualDuration,
    0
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

  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setDate(nextWeekStart.getDate() + 7);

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

    return date >= weekStart.getTime() &&
           date < nextWeekStart.getTime();
  });

  // Temps total
  const todaySeconds = todaySessions.reduce(
    (total, session) => total + session.actualDuration, 0
  );

  const weekSeconds = weekSessions.reduce(
    (total, session) => total + session.actualDuration, 0
  );

  const averageSeconds = weekSeconds / 7;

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

  // Graphique hebdomadaire
  const chartContainer = document.querySelector("#focus-chart-bars");
  const chartTotal = document.querySelector("#focus-chart-total");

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

  chartTotal.textContent = "TOTAL : " + formatTime(weekSeconds);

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

  // Mise à jour des statistiques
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
// DÉMARRAGE D'UNE SESSION
// -------------------------

const sessionForm = document.querySelector("#session-form");
const addSessionButton = document.querySelector("#add-session-button");

addSessionButton.addEventListener("click", () => {
  sessionForm.classList.toggle("hidden");

  if (!sessionForm.classList.contains("hidden")) {
    document.querySelector("#session-subject").focus();
  }
});

const actionContainer = document.querySelector("#session-actions");
const addActionButton = document.querySelector("#add-session-action");

sessionForm.addEventListener("submit", event => {
  event.preventDefault();

  // Empêcher de lancer une deuxième session
  if (localStorage.getItem("activeFocusSession")) {
    alert("Une session est déjà en cours.");
    return;
  }

  const subject = document.querySelector("#session-subject").value.trim();
  const duration = Number(
    document.querySelector("#session-duration").value
  );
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
    elapsedBeforePause: 0,
    status: "active"
  };

  localStorage.setItem(
    "activeFocusSession",
    JSON.stringify(session)
  );

  sessionForm.reset();
  actionContainer.innerHTML = "";
  addActionButton.classList.remove("hidden");
  sessionForm.classList.add("hidden");

  renderActiveSession();
});

// -------------------------
// PLANNING
// -------------------------

function showPlanning() {
  const container = document.querySelector("#planning-days");

  const allTasks = JSON.parse(
    localStorage.getItem("tasksByDate")
  ) || {};

  let selectedWeek = new Date();
  selectedWeek.setHours(0, 0, 0, 0);

  function getMonday(date) {
    const monday = new Date(date);
    const day = monday.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    monday.setDate(monday.getDate() + difference);
    return monday;
  }

  function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function saveTasks() {
    localStorage.setItem("tasksByDate", JSON.stringify(allTasks));
  }

  function renderPlanning() {
    container.innerHTML = "";

    const monday = getMonday(selectedWeek);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const options = { day: "numeric", month: "long" };

    const weekLabel = document.createElement("div");
    weekLabel.className = "planning-week-navigation";

    const previousButton = document.createElement("button");
    previousButton.type = "button";
    previousButton.textContent = "‹";

    const weekTitle = document.createElement("span");
    weekTitle.textContent =
      `${monday.toLocaleDateString("fr-FR", options)} — ${sunday.toLocaleDateString("fr-FR", options)}`;

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.textContent = "›";

    previousButton.addEventListener("click", () => {
      selectedWeek.setDate(selectedWeek.getDate() - 7);
      renderPlanning();
    });

    nextButton.addEventListener("click", () => {
      selectedWeek.setDate(selectedWeek.getDate() + 7);
      renderPlanning();
    });

    weekLabel.append(previousButton, weekTitle, nextButton);
    container.appendChild(weekLabel);

    const dayNames = [
      "LUNDI",
      "MARDI",
      "MERCREDI",
      "JEUDI",
      "VENDREDI",
      "SAMEDI",
      "DIMANCHE"
    ];

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(monday);
      currentDate.setDate(monday.getDate() + i);

      const dateKey = getDateKey(currentDate);

      if (!allTasks[dateKey]) {
        allTasks[dateKey] = [];
      }

      const dayContainer = document.createElement("div");
      dayContainer.className = "planning-day";

      const heading = document.createElement("h3");
      heading.textContent =
        `${dayNames[i]} ${currentDate.getDate()}`;

      const taskList = document.createElement("div");
      taskList.className = "planning-task-list";

      allTasks[dateKey].forEach(task => {
        const taskItem = document.createElement("div");
        taskItem.className = "planning-task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
          task.done = checkbox.checked;
          saveTasks();
          renderPlanning();
          showProgress();

          if (dateKey === today) {
            showTasks();
          }
        });

        const title = document.createElement("span");
        title.textContent = task.title;

        if (task.done) {
          title.classList.add("completed-task");
        }

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.className = "planning-delete-button";

        deleteButton.addEventListener("click", () => {
          allTasks[dateKey] = allTasks[dateKey].filter(
            currentTask => currentTask.id !== task.id
          );

          saveTasks();
          renderPlanning();
          showProgress();

          if (dateKey === today) {
            showTasks();
          }
        });

        taskItem.append(checkbox, title, deleteButton);
        taskList.appendChild(taskItem);
      });

      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "planning-add-button";
      addButton.textContent = "+ Ajouter une tâche";

      const form = document.createElement("form");
      form.className = "planning-task-form hidden";

      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "Nom de la tâche...";
      input.required = true;

      const submitButton = document.createElement("button");
      submitButton.type = "submit";
      submitButton.textContent = "Ajouter";

      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.textContent = "Annuler";

      addButton.addEventListener("click", () => {
        form.classList.toggle("hidden");

        if (!form.classList.contains("hidden")) {
          input.focus();
        }
      });

      cancelButton.addEventListener("click", () => {
        form.reset();
        form.classList.add("hidden");
      });

      form.addEventListener("submit", event => {
        event.preventDefault();

        const title = input.value.trim();

        if (!title) return;

        allTasks[dateKey].push({
          id: crypto.randomUUID(),
          title,
          done: false,
          subtasks: []
        });

        saveTasks();
        renderPlanning();
        showProgress();

        if (dateKey === today) {
          showTasks();
        }
      });

      form.append(input, submitButton, cancelButton);

      dayContainer.append(heading, taskList, addButton, form);
      container.appendChild(dayContainer);
    }

    saveTasks();
  }

  renderPlanning();
}

// Navigation PLANNING

const planningPage = document.querySelector("#planning-page");
const dashboardSections = document.querySelectorAll(
  ".app > .section, .app > .navigation-buttons, .app > footer"
);

const openPlanningButton = document.querySelector("#open-planning-button");
console.log("BOUTON PLANNING :", openPlanningButton);
const backFromPlanningButton = document.querySelector("#back-from-planning");

openPlanningButton.addEventListener("click", () => {
  console.log("CLIC PLANNING DÉTECTÉ");
  dashboardSections.forEach(section => {
    section.classList.add("hidden");
  });

  focusPage.classList.add("hidden");
  planningPage.classList.remove("hidden");

  showPlanning();
  window.scrollTo(0, 0);
});

backFromPlanningButton.addEventListener("click", () => {
  planningPage.classList.add("hidden");

  dashboardSections.forEach(section => {
    section.classList.remove("hidden");
  });

  window.scrollTo(0, 0);
});

// -------------------------
// NAVIGATION TEMPS LIBRE
// -------------------------

const freeTimePage = document.querySelector("#free-time-page");
const openFreeTimeButton = document.querySelector("#open-free-time-button");
const backFromFreeTimeButton = document.querySelector("#back-from-free-time");

const defaultFreeTimeCategories = [
  "Lecture",
  "Apprentissage",
  "Culture générale",
  "Développement personnel",
  "Créativité",
  "Sport",
  "Organisation",
  "Autre"
];

let freeTimeCategories = JSON.parse(
  localStorage.getItem("freeTimeCategories") || "null"
) || [...defaultFreeTimeCategories];

function normalizeFreeTimeCategories() {
  const withoutOther = freeTimeCategories.filter(category => category !== "Autre");
  freeTimeCategories = [...withoutOther, "Autre"];
}

normalizeFreeTimeCategories();

function saveFreeTimeCategories() {
  localStorage.setItem(
    "freeTimeCategories",
    JSON.stringify(freeTimeCategories)
  );
}

const freeTimeCategorySelect = document.querySelector("#free-time-category");
const freeTimeActivitiesContainer = document.querySelector("#free-time-activities");
const freeTimeNameInput = document.querySelector("#free-time-name");
const freeTimeDurationInput = document.querySelector("#free-time-duration");
const freeTimeDifficultyInput = document.querySelector("#free-time-difficulty");
const addFreeTimeActivityButton = document.querySelector("#add-free-time-activity");

let freeTimeActivities = JSON.parse(
  localStorage.getItem("freeTimeActivities") || "[]"
);

function saveFreeTimeActivities() {
  localStorage.setItem(
    "freeTimeActivities",
    JSON.stringify(freeTimeActivities)
  );
}

if (freeTimePage && freeTimeCategorySelect && freeTimeActivitiesContainer) {
  let openCategoryName = null;
  let isEditMode = false;

  const toggleCreateActivityButton = document.createElement("button");
  toggleCreateActivityButton.type = "button";
  toggleCreateActivityButton.id = "toggle-create-activity-button";
  toggleCreateActivityButton.textContent = "+ Création d'activité";

  const freeTimeFormEl = document.querySelector("#free-time-form");
  if (freeTimeFormEl) {
    freeTimeFormEl.classList.add("hidden");
    freeTimeFormEl.parentNode.insertBefore(toggleCreateActivityButton, freeTimeFormEl);

    toggleCreateActivityButton.addEventListener("click", () => {
      freeTimeFormEl.classList.toggle("hidden");
      if (!freeTimeFormEl.classList.contains("hidden") && freeTimeNameInput) {
        freeTimeNameInput.focus();
      }
    });
  }

  const categoriesAccordion = document.createElement("div");
  categoriesAccordion.id = "free-time-categories-accordion";

  const categoryActionsBar = document.createElement("div");
  categoryActionsBar.id = "free-time-category-actions-bar";

  const editModeButton = document.createElement("button");
  editModeButton.type = "button";
  editModeButton.id = "edit-free-time-mode-button";
  editModeButton.textContent = "Modifier";

  const resetCategoriesButton = document.createElement("button");
  resetCategoriesButton.type = "button";
  resetCategoriesButton.id = "reset-free-time-categories";
  resetCategoriesButton.textContent = "Réinitialiser";

  categoryActionsBar.append(editModeButton, resetCategoriesButton);

  const categoryManager = document.createElement("div");
  categoryManager.id = "free-time-category-manager";
  categoryManager.classList.add("hidden");

  categoryManager.innerHTML = `
    <form id="free-time-category-form">
      <input
        type="text"
        id="new-free-time-category"
        placeholder="Nom de la nouvelle catégorie..."
        maxlength="30"
        required
      >
      <button type="submit">+ Créer</button>
    </form>
    <div id="free-time-category-list"></div>
  `;

  freeTimeActivitiesContainer.parentNode.insertBefore(
    categoriesAccordion,
    freeTimeActivitiesContainer
  );
  freeTimeActivitiesContainer.parentNode.insertBefore(
    categoryActionsBar,
    freeTimeActivitiesContainer
  );
  freeTimeActivitiesContainer.parentNode.insertBefore(
    categoryManager,
    freeTimeActivitiesContainer
  );

  freeTimeActivitiesContainer.classList.add("hidden");

  const categoryForm = document.querySelector("#free-time-category-form");
  const newCategoryInput = document.querySelector("#new-free-time-category");
  const categoryList = document.querySelector("#free-time-category-list");

  function updateFreeTimeCategorySelect() {
    normalizeFreeTimeCategories();
    freeTimeCategorySelect.innerHTML = "";

    freeTimeCategories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      freeTimeCategorySelect.appendChild(option);
    });
  }

  function updateSavedActivityCategories(oldCategory, newCategory) {
    const savedActivities = localStorage.getItem("freeTimeActivities");
    if (savedActivities === null) return;

    const activities = JSON.parse(savedActivities);
    activities.forEach(activity => {
      if (activity.category === oldCategory) {
        activity.category = newCategory;
      }
    });

    localStorage.setItem("freeTimeActivities", JSON.stringify(activities));
    freeTimeActivities = activities;
  }

  function addActivityToTodayTasks(activity) {
    const allTasks = JSON.parse(localStorage.getItem("tasksByDate")) || {};
    if (!allTasks[today]) {
      allTasks[today] = [];
    }

    const label = activity.duration
      ? `${activity.name} (${activity.duration})`
      : activity.name;

    allTasks[today].push({
      id: crypto.randomUUID(),
      title: label,
      done: false,
      subtasks: []
    });

    localStorage.setItem("tasksByDate", JSON.stringify(allTasks));
    showTasks();
    showProgress();
  }

  function renderFreeTimeCategoryBlocks() {
    normalizeFreeTimeCategories();
    categoriesAccordion.innerHTML = "";

    freeTimeCategories.forEach(category => {
      const block = document.createElement("div");
      block.className = "free-time-category-block";

      const isOpen = openCategoryName === category;
      if (isOpen) {
        block.classList.add("is-open");
      }

      const matchingActivities = freeTimeActivities.filter(
        act => (act.category || "Autre") === category
      );

      const headerButton = document.createElement("button");
      headerButton.type = "button";
      headerButton.className = "free-time-category-trigger";

      const nameSpan = document.createElement("span");
      nameSpan.className = "free-time-category-name";
      nameSpan.textContent = category;

      const countSpan = document.createElement("span");
      countSpan.className = "free-time-category-count";
      countSpan.textContent = `${matchingActivities.length} ${isOpen ? "−" : "+"}`;

      headerButton.append(nameSpan, countSpan);

      headerButton.addEventListener("click", () => {
        openCategoryName = openCategoryName === category ? null : category;
        renderFreeTimeCategoryBlocks();
      });

      block.appendChild(headerButton);

      if (isOpen) {
        const panel = document.createElement("div");
        panel.className = "free-time-category-panel";

        if (matchingActivities.length === 0) {
          const empty = document.createElement("p");
          empty.className = "free-time-empty";
          empty.textContent = "Aucune activité dans cette catégorie.";
          panel.appendChild(empty);
        } else {
          matchingActivities.forEach(activity => {
            const row = document.createElement("div");
            row.className = "free-time-activity-row";

            const info = document.createElement("div");
            info.className = "free-time-activity-info";

            const title = document.createElement("span");
            title.className = "free-time-activity-title";
            title.textContent = activity.name;

            const detailsParts = [];
            if (activity.duration) detailsParts.push(activity.duration);
            if (activity.difficulty) detailsParts.push(activity.difficulty);

            info.appendChild(title);

            if (detailsParts.length > 0) {
              const meta = document.createElement("span");
              meta.className = "free-time-activity-meta";
              meta.textContent = detailsParts.join(" · ");
              info.appendChild(meta);
            }

            const actions = document.createElement("div");
            actions.className = "free-time-activity-actions";

            const editActivityButton = document.createElement("button");
            editActivityButton.type = "button";
            editActivityButton.className = "free-time-edit-button";
            editActivityButton.textContent = "Modifier";

            editActivityButton.addEventListener("click", () => {
              const newName = prompt("Nom de l'activité :", activity.name);
              if (newName === null) return;

              const cleanName = newName.trim();
              if (!cleanName) return;

              const newDuration = prompt(
                "Durée (ex : 30 min) :",
                activity.duration || ""
              );
              if (newDuration === null) return;

              const newDifficulty = prompt(
                "Difficulté (facultatif) :",
                activity.difficulty || ""
              );
              if (newDifficulty === null) return;

              const newCategory = prompt(
                `Catégorie (${freeTimeCategories.join(", ")}) :`,
                activity.category || "Autre"
              );
              if (newCategory === null) return;

              const matchedCategory = freeTimeCategories.find(
                cat => cat.toLowerCase() === newCategory.trim().toLowerCase()
              );

              activity.name = cleanName;
              activity.duration = newDuration.trim();
              activity.difficulty = newDifficulty.trim();
              activity.category = matchedCategory || activity.category || "Autre";

              saveFreeTimeActivities();
              openCategoryName = activity.category;
              renderFreeTimeCategoryBlocks();
            });

            const toTaskButton = document.createElement("button");
            toTaskButton.type = "button";
            toTaskButton.className = "free-time-to-task-button";
            toTaskButton.textContent = "+ Tâche";
            toTaskButton.addEventListener("click", () => {
              addActivityToTodayTasks(activity);
              toTaskButton.textContent = "Ajoutée ✓";
            });

            actions.appendChild(toTaskButton);

            if (isEditMode) {
              actions.appendChild(editActivityButton);

              const deleteActivityButton = document.createElement("button");
              deleteActivityButton.type = "button";
              deleteActivityButton.className = "free-time-delete-button";
              deleteActivityButton.textContent = "×";
              deleteActivityButton.addEventListener("click", () => {
                freeTimeActivities = freeTimeActivities.filter(
                  item => item.id !== activity.id
                );
                saveFreeTimeActivities();
                renderFreeTimeCategoryBlocks();
              });
              actions.appendChild(deleteActivityButton);
            }

            row.append(info, actions);
            panel.appendChild(row);
          });
        }

        block.appendChild(panel);
      }

      categoriesAccordion.appendChild(block);
    });
  }

  function renderFreeTimeCategories() {
    normalizeFreeTimeCategories();
    categoryList.innerHTML = "";

    freeTimeCategories.forEach(category => {
      const row = document.createElement("div");
      row.className = "free-time-category-row";

      const name = document.createElement("span");
      name.className = "free-time-category-name";
      name.textContent = category;

      const actions = document.createElement("div");
      actions.className = "free-time-category-row-actions";

      const renameButton = document.createElement("button");
      renameButton.type = "button";
      renameButton.textContent = "Renommer";
      renameButton.addEventListener("click", () => {
        const newName = prompt("Nouveau nom :", category);
        if (newName === null) return;

        const cleanName = newName.trim();
        if (!cleanName) return;

        const alreadyExists = freeTimeCategories.some(
          existing =>
            existing.toLowerCase() === cleanName.toLowerCase() &&
            existing !== category
        );

        if (alreadyExists) {
          alert("Cette catégorie existe déjà.");
          return;
        }

        freeTimeCategories = freeTimeCategories.map(item =>
          item === category ? cleanName : item
        );

        if (openCategoryName === category) {
          openCategoryName = cleanName;
        }

        updateSavedActivityCategories(category, cleanName);
        normalizeFreeTimeCategories();
        saveFreeTimeCategories();
        updateFreeTimeCategorySelect();
        renderFreeTimeCategories();
        renderFreeTimeCategoryBlocks();
      });

      actions.appendChild(renameButton);

      if (category !== "Autre") {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Supprimer";
        deleteButton.addEventListener("click", () => {
          const confirmed = confirm(
            `Supprimer "${category}" ? Les activités associées seront déplacées dans Autre.`
          );
          if (!confirmed) return;

          freeTimeCategories = freeTimeCategories.filter(
            item => item !== category
          );

          if (openCategoryName === category) {
            openCategoryName = null;
          }

          updateSavedActivityCategories(category, "Autre");
          normalizeFreeTimeCategories();
          saveFreeTimeCategories();
          updateFreeTimeCategorySelect();
          renderFreeTimeCategories();
          renderFreeTimeCategoryBlocks();
        });

        actions.appendChild(deleteButton);
      }

      row.append(name, actions);
      categoryList.appendChild(row);
    });
  }

  editModeButton.addEventListener("click", () => {
    isEditMode = !isEditMode;
    categoryManager.classList.toggle("hidden", !isEditMode);
    editModeButton.classList.toggle("is-active", isEditMode);
    renderFreeTimeCategoryBlocks();
  });

  categoryForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = newCategoryInput.value.trim();
    if (!name) return;

    const alreadyExists = freeTimeCategories.some(
      category => category.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      alert("Cette catégorie existe déjà.");
      return;
    }

    freeTimeCategories.push(name);
    normalizeFreeTimeCategories();

    saveFreeTimeCategories();
    updateFreeTimeCategorySelect();
    renderFreeTimeCategories();
    renderFreeTimeCategoryBlocks();

    newCategoryInput.value = "";
  });

  resetCategoriesButton.addEventListener("click", () => {
    const confirmed = confirm(
      "Réinitialiser les catégories d'origine ? Les activités des catégories personnalisées seront conservées dans Autre."
    );
    if (!confirmed) return;

    const savedActivities = localStorage.getItem("freeTimeActivities");
    if (savedActivities !== null) {
      const activities = JSON.parse(savedActivities);
      activities.forEach(activity => {
        if (!defaultFreeTimeCategories.includes(activity.category)) {
          activity.category = "Autre";
        }
      });
      localStorage.setItem("freeTimeActivities", JSON.stringify(activities));
      freeTimeActivities = activities;
    }

    freeTimeCategories = [...defaultFreeTimeCategories];
    normalizeFreeTimeCategories();
    openCategoryName = null;

    saveFreeTimeCategories();
    updateFreeTimeCategorySelect();
    renderFreeTimeCategories();
    renderFreeTimeCategoryBlocks();
  });

  if (addFreeTimeActivityButton) {
    addFreeTimeActivityButton.addEventListener("click", () => {
      if (!freeTimeNameInput || !freeTimeCategorySelect) return;

      const name = freeTimeNameInput.value.trim();
      const duration = freeTimeDurationInput
        ? freeTimeDurationInput.value.trim()
        : "";
      const category = freeTimeCategorySelect.value || "Autre";
      const difficulty = freeTimeDifficultyInput
        ? freeTimeDifficultyInput.value.trim()
        : "";

      if (!name) {
        freeTimeNameInput.focus();
        return;
      }

      freeTimeActivities.push({
        id: crypto.randomUUID(),
        name,
        duration,
        category,
        difficulty
      });

      saveFreeTimeActivities();
      openCategoryName = category;
      renderFreeTimeCategoryBlocks();

      freeTimeNameInput.value = "";
      if (freeTimeDurationInput) freeTimeDurationInput.value = "";
      if (freeTimeDifficultyInput) freeTimeDifficultyInput.value = "";
      if (freeTimeFormEl) freeTimeFormEl.classList.add("hidden");
    });
  }

  updateFreeTimeCategorySelect();
  renderFreeTimeCategories();
  renderFreeTimeCategoryBlocks();
}

// Ouvrir TEMPS LIBRE
if (openFreeTimeButton && freeTimePage) {
  openFreeTimeButton.addEventListener("click", () => {
    dashboardSections.forEach(section => {
      section.classList.add("hidden");
    });

    if (focusPage) focusPage.classList.add("hidden");
    if (planningPage) planningPage.classList.add("hidden");
    freeTimePage.classList.remove("hidden");

    window.scrollTo(0, 0);
  });
}

// Retour au tableau de bord
if (backFromFreeTimeButton && freeTimePage) {
  backFromFreeTimeButton.addEventListener("click", () => {
    freeTimePage.classList.add("hidden");

    dashboardSections.forEach(section => {
      section.classList.remove("hidden");
    });

    window.scrollTo(0, 0);
  });
}

// -------------------------
// LANCEMENT
// -------------------------

renderActiveSession();
renderFocusStatistics();

setInterval(updateFocusTimer, 250);

// Réinitialiser les statistiques FOCUS
const resetFocusButton = document.querySelector("#reset-focus-button");

if (resetFocusButton) {
  resetFocusButton.addEventListener("click", () => {
    const history = JSON.parse(localStorage.getItem("focusHistory")) || [];

    if (history.length === 0) {
      alert("Aucune statistique à réinitialiser.");
      return;
    }

    const confirmed = confirm(
      "Réinitialiser les statistiques FOCUS ? L'ancien historique sera archivé."
    );

    if (!confirmed) return;

    const archive = JSON.parse(localStorage.getItem("focusHistoryArchive")) || [];

    localStorage.setItem(
      "focusHistoryArchive",
      JSON.stringify([...archive, ...history])
    );

    localStorage.setItem("focusHistory", JSON.stringify([]));

    renderFocusStatistics();

    alert("Statistiques FOCUS réinitialisées. Ton ancien historique est archivé.");
  });
}

if (addActionButton && actionContainer) {
  addActionButton.addEventListener("click", () => {
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Action à faire...";
    actionContainer.appendChild(input);
    input.focus();
  });
}

if (backFromPlanningButton) {
  backFromPlanningButton.addEventListener("click", () => {
    showTasks();
    showProgress();
  });
}
