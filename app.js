(function () {
  "use strict";

  const MAX_SELECTION = 3;
  const state = { selectedNumbers: [], purchaseQuantity: 5, generatedGames: [] };
  const core = globalThis.LottoCore;
  const numberGrid = document.querySelector("#number-grid");
  const selectedSlots = document.querySelector("#selected-slots");
  const selectionProgress = document.querySelector("#selection-progress");
  const quantityInput = document.querySelector("#quantity");
  const errorMessage = document.querySelector("#error-message");
  const generateButton = document.querySelector("#generate");
  const resultsSection = document.querySelector("#results-section");
  const resultsList = document.querySelector("#results-list");
  const copyButton = document.querySelector("#copy-all");

  function formatNumber(number) { return String(number).padStart(2, "0"); }
  function showError(message) { errorMessage.textContent = message; }

  function renderSelection() {
    const selectedSet = new Set(state.selectedNumbers);
    numberGrid.querySelectorAll("button").forEach((button) => {
      const isSelected = selectedSet.has(Number(button.dataset.number));
      button.classList.toggle("selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
    selectedSlots.replaceChildren();
    for (let index = 0; index < MAX_SELECTION; index += 1) {
      const slot = document.createElement("span");
      const number = state.selectedNumbers[index];
      slot.className = number ? "selected-slot" : "empty-slot";
      slot.textContent = number ? formatNumber(number) : "—";
      selectedSlots.append(slot);
    }
    const count = state.selectedNumbers.length;
    if (count === MAX_SELECTION) {
      selectionProgress.innerHTML = "희망번호 선택 완료 <strong>✓</strong>";
      selectionProgress.classList.add("complete");
    } else {
      selectionProgress.innerHTML = `희망번호를 선택해주세요 <strong>${count}/3</strong>`;
      selectionProgress.classList.remove("complete");
    }
    generateButton.disabled = count !== MAX_SELECTION;
  }

  function toggleNumber(number) {
    const selectedIndex = state.selectedNumbers.indexOf(number);
    if (selectedIndex >= 0) {
      state.selectedNumbers.splice(selectedIndex, 1);
      showError("");
    } else if (state.selectedNumbers.length >= MAX_SELECTION) {
      showError("희망번호는 최대 3개까지 선택할 수 있습니다.");
      return;
    } else {
      state.selectedNumbers.push(number);
      state.selectedNumbers.sort((a, b) => a - b);
      showError("");
    }
    renderSelection();
  }

  function createNumberGrid() {
    const fragment = document.createDocumentFragment();
    for (let number = 1; number <= 45; number += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `number-button range-${core.ballRange(number)}`;
      button.dataset.number = number;
      button.textContent = formatNumber(number);
      button.setAttribute("aria-label", `${number}번`);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => toggleNumber(number));
      fragment.append(button);
    }
    numberGrid.append(fragment);
  }

  function readQuantity() {
    const rawValue = quantityInput.value.trim();
    const quantity = Number(rawValue);
    if (!rawValue || !Number.isInteger(quantity)) {
      showError("구입 수량은 정수로 입력해주세요.");
      return null;
    }
    if (quantity < 1) {
      showError("최소 1게임 이상 선택해주세요.");
      return null;
    }
    if (quantity > 100) {
      showError("한 번에 최대 100게임까지 생성할 수 있습니다.");
      return null;
    }
    state.purchaseQuantity = quantity;
    return quantity;
  }

  function renderGames() {
    resultsList.replaceChildren();
    state.generatedGames.forEach((game, index) => {
      const item = document.createElement("li");
      item.className = "ticket";
      const label = document.createElement("span");
      label.className = "ticket-index";
      label.textContent = `${index + 1}게임`;
      const balls = document.createElement("div");
      balls.className = "balls";
      game.forEach((number) => {
        const isWish = state.selectedNumbers.includes(number);
        const ball = document.createElement("span");
        ball.className = `ball ${isWish ? "wish" : "random"}`;
        ball.textContent = formatNumber(number);
        ball.title = isWish ? "희망번호" : "추천번호";
        balls.append(ball);
      });
      item.append(label, balls);
      resultsList.append(item);
    });
    resultsSection.hidden = false;
  }

  function generateGames(shouldScroll = true) {
    if (state.selectedNumbers.length !== MAX_SELECTION) {
      showError("희망번호 3개를 먼저 선택해주세요.");
      return;
    }
    const quantity = readQuantity();
    if (quantity === null) return;
    showError("");
    state.generatedGames = core.generateTickets(state.selectedNumbers, quantity);
    renderGames();
    if (shouldScroll) resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function changeQuantity(amount) {
    const current = Number.parseInt(quantityInput.value, 10) || 1;
    const next = Math.min(100, Math.max(1, current + amount));
    quantityInput.value = next;
    state.purchaseQuantity = next;
    showError("");
  }

  function resetAll() {
    state.selectedNumbers = [];
    state.purchaseQuantity = 5;
    state.generatedGames = [];
    quantityInput.value = 5;
    resultsSection.hidden = true;
    showError("");
    renderSelection();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelector("#decrease").addEventListener("click", () => changeQuantity(-1));
  document.querySelector("#increase").addEventListener("click", () => changeQuantity(1));
  generateButton.addEventListener("click", () => generateGames());
  document.querySelector("#regenerate").addEventListener("click", () => generateGames(false));
  document.querySelector("#reset").addEventListener("click", resetAll);
  quantityInput.addEventListener("input", () => showError(""));
  copyButton.addEventListener("click", async () => {
    const text = state.generatedGames.map((game, index) => `${index + 1}게임: ${game.map(formatNumber).join(", ")}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      copyButton.textContent = "복사 완료!";
      window.setTimeout(() => { copyButton.textContent = "전체 복사"; }, 1600);
    } catch {
      showError("복사하지 못했습니다. 브라우저의 클립보드 권한을 확인해주세요.");
    }
  });

  createNumberGrid();
  renderSelection();
})();
