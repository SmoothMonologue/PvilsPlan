const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const state = {
  config: null,
  rounds: [],
  questionOrder: [],
  currentRoundIndex: 0,
  currentQuestionIndex: 0,
  publicAsked: false,
  privateAsked: false,
  privateActiveParticipantId: null,
  privateAskedParticipantIds: [],
  privateVisible: false,
  timerSeconds: 600,
  timerId: null,
  currentBidIndex: 0,
  roundBids: [],
  roundWinnerId: null,
  scores: [],
  lastScoreRound: [],
  phase: "setup"
};

const formatter = new Intl.NumberFormat("ko-KR");

function formatMoney(value) {
  return `₩${formatter.format(value)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showView(viewId) {
  $$(".view").forEach((view) => view.classList.remove("active"));
  $(`#${viewId}`).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

function getCounts() {
  return {
    guestCount: Number($("#guestCount").value),
    participantCount: Number($("#participantCount").value),
    roundCount: Number($("#roundCount").value),
    totalLimit: Number($("#totalLimit").value),
    guessTime: Number($("#guessTime").value)
  };
}

function validateCounts(counts) {
  if (
    counts.guestCount < 2 ||
    counts.guestCount > 20 ||
    counts.participantCount < 2 ||
    counts.participantCount > 20 ||
    counts.roundCount < 1 ||
    counts.roundCount > 10 ||
    counts.totalLimit < 0 ||
    counts.guessTime < 1 ||
    counts.guessTime > 60
  ) {
    showToast("인원은 2~20명, 라운드는 1~10개, 추측 시간은 1~60분, 총합 제한은 0원 이상이어야 합니다.");
    return false;
  }
  return true;
}

function buildConfiguration() {
  const counts = getCounts();
  if (!validateCounts(counts)) return;

  const defaultNames = [
    "노예린",
    "정민규",
    "이채림",
    "정다예",
    "정승교",
    "윤지명",
    "조민솔",
    "박상록",
    "김서윤",
    "안성연",
    "오준호",
    "이동규",
    "김도현",
    "최민주",
    "염지웅",
    "이수안"
  ];
  const guestCards = Array.from({ length: counts.guestCount }, (_, guestIndex) => `
    <article class="person-card">
      <h4>게스트 ${guestIndex + 1}</h4>
      <label class="field">
        <span>이름</span>
        <input class="guest-name" data-index="${guestIndex}" type="text" maxlength="20" value="${escapeHtml(defaultNames[guestIndex] || `게스트 ${guestIndex + 1}`)}" placeholder="게스트 이름">
      </label>
      <div class="guest-total">
        <span>입력한 총합</span>
        <strong data-guest-total="${guestIndex}">₩0</strong>
      </div>
    </article>
  `).join("");

  const participantCards = Array.from({ length: counts.participantCount }, (_, participantIndex) => `
    <article class="person-card">
      <h4>참가자 ${participantIndex + 1}</h4>
      <label class="field">
        <span>이름</span>
        <input class="participant-name" data-index="${participantIndex}" type="text" maxlength="20" value="${escapeHtml(defaultNames[participantIndex] || `참가자 ${participantIndex + 1}`)}" placeholder="참가자 이름">
      </label>
    </article>
  `).join("");

  const defaultProducts = [
    "가장 먹고 싶은 저녁 식단 1인분",
    "10년 된 애인과의 하루 데이트 비용",
    "원하는 스타와의 1시간 만남 비용",
    "한 학기 대학 등록금 적정 비용",
    "3년 만의 휴가, 9박 10일 여행 비용"
  ];
  const firstRoundGuestPrices = [
    35000,
    30000,
    100000,
    12000,
    40000,
    300000,
    26000, 
    16000,
    12400,
    30000,
    20000,
    35000,
    50000,
    20000,
    9000,
    500
  ];
  const secondRoundGuestPrices = [
    86000,
    100000,
    30000,
    70000,
    50000,
    50000,
    50000,
    100000,
    60000,
    50000,
    100000,
    35000,
    35000,
    70000,
    30000,
    999999
  ];
  const thirdRoundGuestPrices = [
    9000000,
    3000000,
    1000000,
    5000000,
    5000000,
    100000,
    150000,
    1000000,
    10320,
    0,
    100000,
    350000,
    3000000,
    50000,
    1000000,
    10320
  ];
  const fourthRoundGuestPrices = [
    4500000,
    3000000,
    5000000,
    4500000,
    3000000,
    3000000,
    4000000,
    4000000,
    3000000,
    3000000,
    4000000,
    3500000,
    2000000,
    2000000,
    1500000,
    9900
  ];
  const fifthRoundGuestPrices = [
    7200000,
    8000000,
    5000000,
    1500000,
    2500000,
    7000000,
    6000000,
    5000000,
    6000000,
    5000000,
    3600000,
    3500000,
    2000000,
    3000000,
    2000000,
    1000000
  ];
  const roundCards = Array.from({ length: counts.roundCount }, (_, roundIndex) => `
    <article class="round-card">
      <h4>라운드 ${roundIndex + 1}</h4>
      <label class="field">
        <span>상품 이름</span>
        <input class="product-name" data-round="${roundIndex}" type="text" maxlength="30" value="${escapeHtml(defaultProducts[roundIndex] || `상품 ${roundIndex + 1}`)}" placeholder="상품 이름">
      </label>
      <label class="field">
        <span>이 라운드 승점</span>
        <input class="round-points" data-round="${roundIndex}" type="number" min="1" max="99" value="1">
      </label>
      <div class="price-input-grid">
        ${Array.from({ length: counts.guestCount }, (_, guestIndex) => `
          <label class="field">
            <span>게스트 ${guestIndex + 1} 가격</span>
            <input class="guest-price" data-round="${roundIndex}" data-guest="${guestIndex}" type="number" min="0" step="1" value="${roundIndex === 0 && firstRoundGuestPrices[guestIndex] !== undefined ? firstRoundGuestPrices[guestIndex] : roundIndex === 1 && secondRoundGuestPrices[guestIndex] !== undefined ? secondRoundGuestPrices[guestIndex] : roundIndex === 2 && thirdRoundGuestPrices[guestIndex] !== undefined ? thirdRoundGuestPrices[guestIndex] : roundIndex === 3 && fourthRoundGuestPrices[guestIndex] !== undefined ? fourthRoundGuestPrices[guestIndex] : roundIndex === 4 && fifthRoundGuestPrices[guestIndex] !== undefined ? fifthRoundGuestPrices[guestIndex] : ""}" placeholder="가격">
          </label>
        `).join("")}
      </div>
    </article>
  `).join("");

  $("#configurationContent").innerHTML = `
    <div class="config-section">
      <h3>게스트 이름</h3>
      <div class="config-grid">${guestCards}</div>
    </div>
    <div class="config-section">
      <h3>참가자 이름</h3>
      <div class="config-grid">${participantCards}</div>
    </div>
    <div class="config-section">
      <h3>라운드별 상품·가격·승점</h3>
      <div class="config-grid">${roundCards}</div>
    </div>
  `;

  $("#configurationSection").classList.remove("hidden");
  updateGuestTotals();
  $("#configurationSection").scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateGuestTotals() {
  const guestCount = Number($("#guestCount").value);
  const totals = Array(guestCount).fill(0);

  $$(".guest-price").forEach((input) => {
    const guestIndex = Number(input.dataset.guest);
    const price = Number(input.value);
    if (Number.isFinite(price) && price > 0) totals[guestIndex] += price;
  });

  $$("[data-guest-total]").forEach((element) => {
    element.textContent = formatMoney(totals[Number(element.dataset.guestTotal)] || 0);
  });
}

function collectConfiguration() {
  const counts = getCounts();
  const guests = $$(".guest-name").map((input) => input.value.trim());
  const participants = $$(".participant-name").map((input) => input.value.trim());
  const rounds = [];

  for (let roundIndex = 0; roundIndex < counts.roundCount; roundIndex += 1) {
    const product = $(`.product-name[data-round="${roundIndex}"]`).value.trim();
    const points = Number($(`.round-points[data-round="${roundIndex}"]`).value);
    const guestPrices = $$(".guest-price")
      .filter((input) => Number(input.dataset.round) === roundIndex)
      .map((input) => input.value.trim() === "" ? Number.NaN : Number(input.value));

    if (!product || guestPrices.some((price) => !Number.isFinite(price) || price < 0)) {
      showToast(`${roundIndex + 1}라운드의 상품과 모든 게스트 가격을 입력해 주세요.`);
      return null;
    }
    if (points < 1) {
      showToast(`${roundIndex + 1}라운드의 승점을 확인해 주세요.`);
      return null;
    }
    rounds.push({ product, points, guestPrices });
  }

  if (guests.some((name) => !name) || participants.some((name) => !name)) {
    showToast("모든 게스트와 참가자의 이름을 입력해 주세요.");
    return null;
  }

  return {
    guestCount: counts.guestCount,
    participantCount: counts.participantCount,
    roundCount: counts.roundCount,
    totalLimit: counts.totalLimit,
    guessTime: counts.guessTime,
    lastRoundInfoEnabled: $("#lastRoundInfoEnabled").checked,
    guests,
    participants,
    rounds
  };
}

function shuffled(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }
  return copy;
}

function initializeGame() {
  const config = collectConfiguration();
  if (!config) return;

  state.config = config;
  state.rounds = config.rounds
    .map((round, index) => ({
      ...round,
      originalIndex: index,
      sum: round.guestPrices.reduce((sum, price) => sum + price, 0)
    }))
    .sort((a, b) => a.sum - b.sum || a.originalIndex - b.originalIndex);
  const participantPool = config.participants.map((name, index) => ({ id: index, name }));
  state.questionOrder = shuffled(participantPool);
  state.currentRoundIndex = 0;
  state.currentQuestionIndex = 0;
  state.currentBidIndex = 0;
  state.roundBids = [];
  state.scores = config.participants.map(() => 0);
  state.lastScoreRound = config.participants.map(() => -1);
  state.phase = "intro";

  renderIntro();
  showView("introView");
  $("#gameStatus").textContent = "게임 준비 완료";
}

function renderIntro() {
  const guestTotals = state.config.guests.map((name, guestIndex) => ({
    name,
    total: state.config.rounds.reduce((sum, round) => sum + round.guestPrices[guestIndex], 0)
  }));

  $("#guestSummaryGrid").innerHTML = guestTotals.map((guest) => `
    <article class="summary-card">
      <span>${escapeHtml(guest.name)}</span>
      <strong>${formatMoney(guest.total)}</strong>
    </article>
  `).join("");

  $("#questionOrder").innerHTML = state.questionOrder
    .map((participant, index) => `<span class="order-chip">${index + 1}. ${escapeHtml(participant.name)}</span>`)
    .join("");
}

function beginRound() {
  state.phase = "guess";
  state.currentQuestionIndex = 0;
  state.currentBidIndex = 0;
  state.roundBids = [];
  state.publicAsked = false;
  state.privateAsked = false;
  state.privateActiveParticipantId = null;
  state.privateAskedParticipantIds = [];
  state.privateVisible = false;
  state.timerSeconds = state.config.guessTime * 60;

  $$(".game-content .stage").forEach((stage) => stage.classList.remove("active"));
  $("#guessStage").classList.add("active");
  showView("gameView");
  renderRoundChrome();
  renderGuessStage();
  startTimer();
}

function renderRoundChrome() {
  const round = state.rounds[state.currentRoundIndex];
  $("#roundNumber").textContent = state.currentRoundIndex + 1;
  $("#roundTotal").textContent = state.config.roundCount;
  $("#roundProgress").style.width = `${((state.currentRoundIndex + 1) / state.config.roundCount) * 100}%`;
  $("#sidebarProduct").textContent = round.product;
  $("#sidebarRange").textContent = `${round.points}점`;

  $("#scoreList").innerHTML = state.config.participants
    .map((name, index) => `
      <div class="score-item"><span>${escapeHtml(name)}</span><strong>${state.scores[index]}점</strong></div>
    `)
    .join("");

  $("#guestTotalList").innerHTML = state.config.guests
    .map((name, guestIndex) => {
      const total = state.config.rounds.reduce(
        (sum, round) => sum + round.guestPrices[guestIndex],
        0
      );
      return `
        <div class="score-item"><span>${escapeHtml(name)}</span><strong>${formatMoney(total)}</strong></div>
      `;
    })
    .join("");

  $("#roundQueue").innerHTML = state.rounds
    .map((roundItem, index) => `
      <div class="round-item ${index === state.currentRoundIndex ? "current" : ""} ${index < state.currentRoundIndex ? "done" : ""}">
        <span>${index + 1}. ${index <= state.currentRoundIndex ? escapeHtml(roundItem.product) : "???"}</span>
        <small>${roundItem.points}점</small>
      </div>
    `)
    .join("");
}

function renderGuessStage() {
  const round = state.rounds[state.currentRoundIndex];
  const isFinalRoundWithoutInfo =
    state.currentRoundIndex === state.config.roundCount - 1 &&
    !state.config.lastRoundInfoEnabled;
  $("#guessTitle").textContent = round.product;
  $("#guessSubtitle").textContent = `상품이 공개되었습니다. ${state.config.guessTime}분 동안 게스트들의 가격을 추측하고 정보를 확인하세요.`;
  $("#questionFlow").classList.toggle("hidden", isFinalRoundWithoutInfo);
  $("#lastRoundNotice").classList.toggle("hidden", !isFinalRoundWithoutInfo);
  $("#skipGuessButton").textContent = isFinalRoundWithoutInfo ? "가격 제시 단계로 이동" : "추측 단계 건너뛰기";

  if (!isFinalRoundWithoutInfo) {
    const options = state.config.guests
      .map((name, index) => `<option value="${index}">${escapeHtml(name)}</option>`)
      .join("");
    $("#publicGuestSelect").innerHTML = options;
    $("#privateGuestSelect").innerHTML = options;
    renderPublicQuestion();
  }

  updateTimer();
}

function renderPublicQuestion() {
  state.publicAsked = false;
  $("#publicInfoStage").classList.remove("hidden");
  $("#privateInfoStage").classList.add("hidden");
  $("#publicResult").classList.add("hidden");
  $("#publicResult").textContent = "";
  $("#askPublicButton").disabled = false;
}

function renderPrivateParticipantOptions() {
  const remaining = state.questionOrder.filter(
    (participant) => !state.privateAskedParticipantIds.includes(participant.id)
  );
  $("#privateParticipantSelect").innerHTML = remaining
    .map((participant) => `<option value="${participant.id}">${escapeHtml(participant.name)}</option>`)
    .join("");
  $("#selectPrivateParticipantButton").disabled = remaining.length === 0;
}

function selectPrivateParticipant() {
  const participantId = Number($("#privateParticipantSelect").value);
  if (!Number.isFinite(participantId)) return;
  state.privateActiveParticipantId = participantId;
  state.privateAsked = false;
  state.privateVisible = false;
  const participant = state.questionOrder.find((item) => item.id === participantId);
  $("#activeParticipantName").textContent = participant.name;
  $("#privateResult").classList.add("hidden");
  $("#privateResult").textContent = "";
  $("#nextParticipantButton").disabled = true;
  $("#askPrivateButton").disabled = false;
  setPrivateVisibility(false);
}

function renderQuestionTurn() {
  renderPrivateParticipantOptions();
  if (!state.privateActiveParticipantId) selectPrivateParticipant();
}

function askPublicQuestion() {
  if (state.publicAsked) return;
  const guestIndex = Number($("#publicGuestSelect").value);
  const infoType = $("#publicInfoType").value;
  const round = state.rounds[state.currentRoundIndex];
  const price = round.guestPrices[guestIndex];
  const rank = 1 + round.guestPrices.filter((otherPrice) => otherPrice > price).length;
  const result = $("#publicResult");
  result.innerHTML = infoType === "rank"
    ? `<strong>${escapeHtml(state.config.guests[guestIndex])}</strong>님은 이 상품에서 <strong>${rank}번째</strong>로 높은 가격을 제시했습니다.`
    : `<strong>${escapeHtml(state.config.guests[guestIndex])}</strong>님이 제시한 가격은 <strong>${formatMoney(price)}</strong>입니다.`;
  result.classList.remove("hidden");
  state.publicAsked = true;
  $("#askPublicButton").disabled = true;
  $("#privateInfoStage").classList.remove("hidden");
  renderQuestionTurn();
}

function askPrivateQuestion() {
  if (state.privateAsked) return;
  const guestIndex = Number($("#privateGuestSelect").value);
  const infoType = $("#privateInfoType").value;
  const round = state.rounds[state.currentRoundIndex];
  const price = round.guestPrices[guestIndex];
  const rank = 1 + round.guestPrices.filter((otherPrice) => otherPrice > price).length;
  const result = $("#privateResult");
  result.dataset.guest = guestIndex;
  result.dataset.infoType = infoType;
  result.dataset.price = price;
  result.dataset.rank = rank;
  result.innerHTML = `<strong>${escapeHtml(state.config.guests[guestIndex])}</strong>님의 정보는 주최자 공개 설정에 따라 표시됩니다.`;
  result.classList.remove("hidden");
  state.privateAsked = true;
  $("#askPrivateButton").disabled = true;
  updatePrivateResult();
  updateNextParticipantButton();
}

function setPrivateVisibility(visible) {
  state.privateVisible = visible;
  const button = $("#privateVisibilityButton");
  button.setAttribute("aria-pressed", String(visible));
  button.innerHTML = `<span></span> ${visible ? "비공개 정보 공개 중" : "비공개 정보 숨김"}`;
  updatePrivateResult();
}

function updatePrivateResult() {
  const result = $("#privateResult");
  if (!state.privateAsked || result.classList.contains("hidden")) return;
  const guestIndex = Number(result.dataset.guest);
  const price = Number(result.dataset.price);
  const rank = Number(result.dataset.rank);
  const infoType = result.dataset.infoType;
  const revealed = infoType === "price"
    ? `<strong>${escapeHtml(state.config.guests[guestIndex])}</strong>님이 제시한 가격은 <strong>${formatMoney(price)}</strong>입니다.`
    : `<strong>${escapeHtml(state.config.guests[guestIndex])}</strong>님은 이 상품에서 <strong>${rank}번째</strong>로 높은 가격을 제시했습니다.`;
  result.innerHTML = state.privateVisible
    ? revealed
    : `<strong>${escapeHtml(state.config.guests[guestIndex])}</strong>님의 정보는 주최자에게만 숨겨져 있습니다.`;
}

function updateNextParticipantButton() {
  $("#nextParticipantButton").disabled = !state.privateAsked;
}

function moveToNextParticipant() {
  if (!state.privateAsked) return;
  state.privateAskedParticipantIds.push(state.privateActiveParticipantId);
  state.privateActiveParticipantId = null;
  renderPrivateParticipantOptions();
  if (state.privateAskedParticipantIds.length >= state.questionOrder.length) {
    startBidding();
    return;
  }
  $("#activeParticipantName").textContent = "-";
  $("#privateResult").classList.add("hidden");
  $("#nextParticipantButton").disabled = true;
  $("#askPrivateButton").disabled = true;
  $("#privateParticipantSelect").focus();
}

function startTimer() {
  clearInterval(state.timerId);
  updateTimer();
  state.timerId = setInterval(() => {
    state.timerSeconds -= 1;
    updateTimer();
    if (state.timerSeconds <= 0) {
      clearInterval(state.timerId);
      startBidding();
    }
  }, 1000);
}

function updateTimer() {
  const minutes = Math.floor(Math.max(0, state.timerSeconds) / 60);
  const seconds = Math.max(0, state.timerSeconds) % 60;
  $("#timerDisplay").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function startBidding() {
  clearInterval(state.timerId);
  state.phase = "bid";
  state.currentBidIndex = 0;
  state.roundBids = [];
  $("#guessStage").classList.remove("active");
  $("#bidStage").classList.add("active");
  renderBidTurn();
}

function getParticipantSpent(participantId) {
  return state.rounds
    .slice(0, state.currentRoundIndex)
    .reduce((sum, round) => sum + (round.bids?.find((bid) => bid.participantId === participantId)?.amount || 0), 0);
}

function renderBidTurn() {
  const participantId = state.questionOrder[state.currentBidIndex].id;
  const participantName = state.config.participants[participantId];
  const round = state.rounds[state.currentRoundIndex];
  const spent = getParticipantSpent(participantId);
  const remaining = state.config.totalLimit === 0
    ? null
    : state.config.totalLimit - spent;

  $("#bidParticipantIndex").textContent = String(state.currentBidIndex + 1).padStart(2, "0");
  $("#bidParticipantName").textContent = participantName;
  $("#remainingLimit").textContent = remaining === null ? "제한 없음" : formatMoney(remaining);
  $("#bidInput").value = "";
  if (remaining === null) {
    $("#bidInput").removeAttribute("max");
  } else {
    $("#bidInput").max = remaining;
  }
  $("#bidError").classList.add("hidden");
  $("#bidInput").focus();
}

function appendBidZeros(zeroCount) {
  const currentValue = Number($("#bidInput").value);
  const baseValue = Number.isFinite(currentValue) && currentValue > 0 ? currentValue : 0;
  $("#bidInput").value = baseValue * (10 ** zeroCount);
  $("#bidInput").focus();
}

function submitBid() {
  const participantId = state.questionOrder[state.currentBidIndex].id;
  const round = state.rounds[state.currentRoundIndex];
  const amount = Number($("#bidInput").value);
  const spent = getParticipantSpent(participantId);
  const remaining = state.config.totalLimit === 0
    ? null
    : state.config.totalLimit - spent;
  const error = $("#bidError");

  if (!Number.isFinite(amount) || amount < 1) {
    error.textContent = "가격은 1원 이상이어야 합니다.";
    error.classList.remove("hidden");
    return;
  }
  if (remaining !== null && amount > remaining) {
    error.textContent = `남은 총합 제한은 ${formatMoney(remaining)}입니다.`;
    error.classList.remove("hidden");
    return;
  }

  state.roundBids.push({ participantId, amount });
  state.currentBidIndex += 1;
  if (state.currentBidIndex >= state.questionOrder.length) {
    finishRound();
    return;
  }
  renderBidTurn();
}

function determineWinner() {
  const round = state.rounds[state.currentRoundIndex];
  const guestMax = Math.max(...round.guestPrices);
  const eligible = state.roundBids.filter((bid) => bid.amount <= guestMax);
  const sorted = [...eligible].sort((a, b) => b.amount - a.amount);

  if (sorted.length === 0) return { guestMax, winnerId: null, winningBid: null };

  const topAmount = sorted[0].amount;
  const topBidders = sorted.filter((bid) => bid.amount === topAmount);
  if (topBidders.length > 1) {
    const nextAmount = [...new Set(sorted.map((bid) => bid.amount))]
      .filter((amount) => amount < topAmount)
      .sort((a, b) => b - a)[0];
    if (nextAmount === undefined) return { guestMax, winnerId: null, winningBid: null };
    const nextBidders = sorted.filter((bid) => bid.amount === nextAmount);
    if (nextBidders.length > 1) return { guestMax, winnerId: null, winningBid: null };
    return { guestMax, winnerId: nextBidders[0].participantId, winningBid: nextAmount };
  }

  return { guestMax, winnerId: sorted[0].participantId, winningBid: topAmount };
}

function finishRound() {
  const round = state.rounds[state.currentRoundIndex];
  const result = determineWinner();
  round.bids = [...state.roundBids];
  state.roundWinnerId = result.winnerId;

  if (result.winnerId !== null) {
    state.scores[result.winnerId] += round.points;
    state.lastScoreRound[result.winnerId] = state.currentRoundIndex;
  }

  renderRoundResult(result);
  renderRoundChrome();
  state.phase = "result";
  $("#bidStage").classList.remove("active");
  $("#resultStage").classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderRoundResult(result) {
  const round = state.rounds[state.currentRoundIndex];
  const winnerName = result.winnerId === null
    ? "없음"
    : state.config.participants[result.winnerId];

  $("#resultTitle").textContent = `${round.product} 결과`;
  $("#resultSubtitle").textContent = `게스트 최고가와 참가자 입찰을 공개합니다. 게스트 이름은 공개하지 않습니다.`;
  $("#guestMaxReveal").textContent = formatMoney(result.guestMax);
  $("#roundWinnerReveal").textContent = winnerName;
  $("#roundWinnerDetail").textContent = result.winnerId === null
    ? "이번 라운드의 승점 획득자는 없습니다."
    : `${formatMoney(result.winningBid)}을 제시하여 ${round.points}점을 획득했습니다.`;

  const sortedBids = [...state.roundBids].sort((a, b) => b.amount - a.amount);
  $("#roundBidTable").innerHTML = `
    <table>
      <thead>
        <tr><th>참가자</th><th>제시 가격</th><th>게스트 최고가 이하</th><th>결과</th></tr>
      </thead>
      <tbody>
        ${sortedBids.map((bid) => {
          const isWinner = bid.participantId === result.winnerId;
          return `
            <tr class="${isWinner ? "winner-row" : ""}">
              <td>${escapeHtml(state.config.participants[bid.participantId])}</td>
              <td><strong>${formatMoney(bid.amount)}</strong></td>
              <td>${bid.amount <= result.guestMax ? "O" : "X"}</td>
              <td>${isWinner ? `${round.points}점 획득` : "-"}</td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;

  $("#nextRoundButton").textContent =
    state.currentRoundIndex === state.config.roundCount - 1
      ? "최종 순위 보기"
      : "다음 라운드 →";
}

function advanceRound() {
  if (state.currentRoundIndex >= state.config.roundCount - 1) {
    showFinalRanking();
    return;
  }
  state.currentRoundIndex += 1;
  state.currentQuestionIndex = 0;
  state.currentBidIndex = 0;
  state.roundBids = [];
  state.privateActiveParticipantId = null;
  state.privateAskedParticipantIds = [];
  state.phase = "guess";
  state.timerSeconds = state.config.guessTime * 60;
  $("#resultStage").classList.remove("active");
  $("#guessStage").classList.add("active");
  renderRoundChrome();
  renderGuessStage();
  startTimer();
}

function showFinalRanking() {
  const participantSpending = state.config.participants.map((_, id) =>
    state.rounds.reduce(
      (sum, round) => sum + (round.bids?.find((bid) => bid.participantId === id)?.amount || 0),
      0
    )
  );
  const lowestSpending = Math.min(...participantSpending);
  const savingsBonusEnabled = state.config.totalLimit === 0;
  $("#finalRankingDescription").textContent = savingsBonusEnabled
    ? "총 승점이 같다면 마지막으로 승점을 얻은 라운드가 뒤에 있을수록 높은 순위입니다. 사용 총액 최저 동률 참가자 모두에게 1.5점 보너스를 반영했습니다."
    : "승점이 같다면 마지막으로 승점을 얻은 라운드가 뒤에 있을수록 높은 순위입니다.";

  const ranking = state.config.participants
    .map((name, id) => ({
      id,
      name,
      spending: participantSpending[id],
      bonus: savingsBonusEnabled && participantSpending[id] === lowestSpending ? 1.5 : 0,
      score: state.scores[id] +
        (savingsBonusEnabled && participantSpending[id] === lowestSpending ? 1.5 : 0),
      lastScoreRound: state.lastScoreRound[id]
    }))
    .sort((a, b) => b.score - a.score || b.lastScoreRound - a.lastScoreRound || a.id - b.id);

  $("#finalRanking").innerHTML = ranking.map((participant, index) => `
    <div class="rank-row">
      <span class="rank-number">${index + 1}</span>
      <div class="rank-name">
        <strong>${escapeHtml(participant.name)}</strong>
        <span>사용 총액 ${formatMoney(participant.spending)}${participant.bonus ? " · 절약 보너스 +1.5점" : ""}</span>
      </div>
      <span class="rank-score">${formatPoints(participant.score)}점</span>
    </div>
  `).join("");

  state.phase = "final";
  $("#gameStatus").textContent = "게임 종료";
  $("#resultStage").classList.remove("active");
  $("#finalStage").classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function formatPoints(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function resetGame() {
  clearInterval(state.timerId);
  Object.assign(state, {
    config: null,
    rounds: [],
    questionOrder: [],
    currentRoundIndex: 0,
    currentQuestionIndex: 0,
    publicAsked: false,
    privateAsked: false,
    privateActiveParticipantId: null,
    privateAskedParticipantIds: [],
    privateVisible: false,
    timerSeconds: 600,
    timerId: null,
    currentBidIndex: 0,
    roundBids: [],
    roundWinnerId: null,
    scores: [],
    lastScoreRound: [],
    phase: "setup"
  });
  $("#configurationSection").classList.add("hidden");
  $("#configurationContent").innerHTML = "";
  $("#gameStatus").textContent = "게임 설정 전";
  showView("setupView");
}

function playAgain() {
  const config = state.config;
  state.rounds = config.rounds.map((round, index) => ({
    ...round,
    originalIndex: index,
    sum: round.guestPrices.reduce((sum, price) => sum + price, 0)
  })).sort((a, b) => a.sum - b.sum || a.originalIndex - b.originalIndex);
  state.questionOrder = shuffled(config.participants.map((name, index) => ({ id: index, name })));
  state.currentRoundIndex = 0;
  state.currentQuestionIndex = 0;
  state.currentBidIndex = 0;
  state.roundBids = [];
  state.privateActiveParticipantId = null;
  state.privateAskedParticipantIds = [];
  state.scores = config.participants.map(() => 0);
  state.lastScoreRound = config.participants.map(() => -1);
  state.phase = "intro";
  $("#finalStage").classList.remove("active");
  renderIntro();
  showView("introView");
  $("#gameStatus").textContent = "게임 준비 완료";
}

$("#buildSetupButton").addEventListener("click", buildConfiguration);
$("#startGameButton").addEventListener("click", initializeGame);
$("#configurationContent").addEventListener("input", updateGuestTotals);
$("#backToBasicButton").addEventListener("click", () => {
  $("#configurationSection").classList.add("hidden");
  $(".hero").scrollIntoView({ behavior: "smooth" });
});
$("#beginRoundButton").addEventListener("click", beginRound);
$("#askPublicButton").addEventListener("click", askPublicQuestion);
$("#askPrivateButton").addEventListener("click", askPrivateQuestion);
$("#selectPrivateParticipantButton").addEventListener("click", selectPrivateParticipant);
$("#privateVisibilityButton").addEventListener("click", () => setPrivateVisibility(!state.privateVisible));
$("#nextParticipantButton").addEventListener("click", moveToNextParticipant);
$("#skipGuessButton").addEventListener("click", startBidding);
$("#submitBidButton").addEventListener("click", submitBid);
$$(".unit-buttons button").forEach((button) => {
  button.addEventListener("click", () => appendBidZeros(Number(button.dataset.zeroes)));
});
$("#bidInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") submitBid();
});
$("#nextRoundButton").addEventListener("click", advanceRound);
$("#resetButton").addEventListener("click", () => {
  if (state.phase === "setup" || confirm("현재 게임을 초기화하고 설정 화면으로 돌아갈까요?")) resetGame();
});
$("#brandButton").addEventListener("click", () => {
  if (state.phase === "setup" || confirm("게임 설정 화면으로 돌아갈까요?")) resetGame();
});
$("#playAgainButton").addEventListener("click", playAgain);
$("#newGameButton").addEventListener("click", resetGame);
