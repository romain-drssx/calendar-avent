const doorsElement = document.querySelector("#doors");
const progressLabel = document.querySelector("#progress-label");
const progressFill = document.querySelector("#progress-fill");
const calendarStatus = document.querySelector("#calendar-status");
const reasonDialog = document.querySelector("#reason-dialog");
const dialogDay = document.querySelector("#dialog-day");
const dialogMessage = document.querySelector("#dialog-message");
const countdown = document.querySelector("#countdown");
const reasonFrame = document.querySelector("#reason-frame");

let dailyProgress = 0;
let previewMode = false;
let countdownInterval = null;

function updateCalendarProgress(date = new Date()) {
  dailyProgress = date.getMonth() === 11 ? Math.min(date.getDate(), 25) : 0;
  progressLabel.textContent = `${dailyProgress} / 25 raisons dévoilées`;
  progressFill.style.width = `${dailyProgress * 4}%`;

  if (previewMode) {
    calendarStatus.textContent = "Aperçu activé : toutes les raisons sont accessibles.";
  } else if (date.getMonth() !== 11) {
    calendarStatus.textContent = "Les premières cases s’ouvriront le 1er décembre.";
  } else if (date.getDate() > 25) {
    calendarStatus.textContent = "Toutes les cases de décembre sont ouvertes.";
  } else {
    calendarStatus.textContent = `La case du jour t’attend — nous sommes le ${date.getDate()} décembre.`;
  }
}

function stopCountdown() {
  if (countdownInterval !== null) {
    window.clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function showDoorContent(day) {
  const isUnlocked = previewMode || day <= dailyProgress;
  dialogDay.textContent = `Le ${day} décembre`;

  if (isUnlocked) {
    dialogMessage.hidden = true;
    countdown.hidden = true;
    reasonFrame.hidden = false;
    reasonFrame.title = `Raison du ${day} décembre`;
    reasonFrame.classList.toggle("reel-frame", day === 17);
    reasonFrame.style.height = day === 17 ? "560px" : day === 21 ? "600px" : "";
    reasonFrame.src = `cases/${String(day).padStart(2, "0")}.html`;
  } else {
    reasonFrame.hidden = true;
    reasonFrame.removeAttribute("src");
    dialogMessage.hidden = false;
    dialogMessage.textContent = `Cette petite raison t’attendra le ${day} décembre. La patience fait aussi partie de la magie.`;
    countdown.hidden = false;
  }
}

function startCountdown(day) {
  const opensAt = new Date(new Date().getFullYear(), 11, day).getTime();

  function updateCountdown() {
    const remainingSeconds = Math.ceil((opensAt - Date.now()) / 1000);

    if (remainingSeconds <= 0) {
      stopCountdown();
      updateCalendarProgress();
      updateDoorAvailability();
      showDoorContent(day);
      return;
    }

    const days = Math.floor(remainingSeconds / 86400);
    const hours = Math.floor((remainingSeconds % 86400) / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;
    countdown.textContent = `Ouverture dans ${days} j ${String(hours).padStart(2, "0")} h ${String(minutes).padStart(2, "0")} min ${String(seconds).padStart(2, "0")} s`;
  }

  updateCountdown();
  if (!countdown.hidden) {
    countdownInterval = window.setInterval(updateCountdown, 1000);
  }
}

function openDoor(day) {
  stopCountdown();
  showDoorContent(day);
  reasonDialog.showModal();

  if (!previewMode && day > dailyProgress) {
    startCountdown(day);
  }
}

function getDoorLabel(day, isUnlocked) {
  if (day === 25) {
    return isUnlocked ? "Joyeux Noël !" : "jour de Noël";
  }
  return isUnlocked ? "à découvrir" : "bientôt";
}

function getDoorAriaLabel(day, isUnlocked) {
  if (day === 25) {
    return isUnlocked
      ? "Ouvrir la case spéciale de Noël, le 25 décembre"
      : "Case spéciale de Noël, disponible le 25 décembre";
  }
  return isUnlocked ? `Ouvrir la raison du ${day} décembre` : `Case ${day}, bientôt disponible`;
}

for (let day = 1; day <= 25; day += 1) {
  const isUnlocked = day <= dailyProgress;
  const button = document.createElement("button");
  button.className = `door ${isUnlocked ? "is-unlocked" : "is-locked"}${day === dailyProgress && isUnlocked ? " is-today" : ""}${day === 25 ? " is-christmas" : ""}`;
  button.type = "button";
  button.setAttribute("aria-label", getDoorAriaLabel(day, isUnlocked));
  button.innerHTML = `<span class="door-number">${day}</span><span class="door-label">${getDoorLabel(day, isUnlocked)}</span>`;
  button.addEventListener("click", () => openDoor(day));
  doorsElement.append(button);
}

updateCalendarProgress();
updateDoorAvailability();
reasonDialog.addEventListener("close", stopCountdown);

function updateDoorAvailability() {
  doorsElement.querySelectorAll(".door").forEach((button, index) => {
    const day = index + 1;
    const isUnlocked = previewMode || day <= dailyProgress;
    button.classList.toggle("is-unlocked", isUnlocked);
    button.classList.toggle("is-locked", !isUnlocked);
    button.classList.toggle("is-today", !previewMode && day === dailyProgress);
    button.setAttribute("aria-label", getDoorAriaLabel(day, isUnlocked));
    button.querySelector(".door-label").textContent = getDoorLabel(day, isUnlocked);
  });
}

window.ADMIN = Object.freeze({
  show() {
    previewMode = true;
    updateDoorAvailability();
    updateCalendarProgress();
  }
});
