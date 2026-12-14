import {
  CAFE_NAME,
  CATEGORIES,
  MENUS,
  OPTION_DEFS,
  balanceLines,
  formatPrice,
  getMenuById,
  getOptionSteps,
  withJosa,
} from "./data.js";

const STORAGE_KEY = "cafe-kiosk-tutorial-done-v2";

const state = {
  screen: "boot",
  guide: null, // { on, phase, spoken, steps }
  missionIds: [],
  dining: null,
  category: "coffee",
  selectedMenu: null,
  optionSteps: [],
  optionIndex: 0,
  currentOptions: {},
  cart: [],
  softHint: "",
  paymentMethod: null,
  mission: [], // { menuId, options }
  missionPay: null,
};

/** 설명 문장을 위·아래 글자 수가 비슷한 두 줄(HTML)로 만든다 */
function bal(text, maxSingle) {
  return balanceLines(text, maxSingle).map(escapeHtml).join("<br />");
}

function categoryName(catId) {
  return CATEGORIES.find((c) => c.id === catId)?.name || catId;
}

/** 다른 카테고리로 시작해서, 탭을 바꾸는 연습을 하게 함 */
function otherCategory(catId) {
  return CATEGORIES.find((c) => c.id !== catId)?.id || "coffee";
}

/**
 * 튜토리얼 안내 문구·강조 대상.
 * 미션(정해진 메뉴)은 주지 않고, 원하는 메뉴를 자유롭게 골라 보며 사용법만 설명한다.
 * target: 강조(깜빡임)할 곳, allow: 강조는 안 하지만 눌러도 되는 곳
 */
function buildGuideSteps() {
  const steps = {
    tap: {
      caption: "화면을 눌러 주문을 시작해요.",
      voice: "화면을 눌러 주문을 시작하세요.",
      target: "#tap-area",
    },
    dining: {
      caption: "먹고 가기 또는 포장하기를 눌러 주세요.",
      voice: "먹고 갈지 포장할지 선택하세요.",
      target: "[data-dining]",
    },
    menu: {
      caption: "카테고리로 메뉴 종류를 바꿀 수 있어요. 원하는 메뉴를 눌러 보세요.",
      voice:
        "위쪽 카테고리를 누르면 메뉴 종류를 바꿀 수 있어요. 원하는 메뉴를 눌러 보세요.",
      target: ".menu-grid",
      allow: "[data-cat], [data-menu]",
    },
    detail: {
      caption: "설명을 읽고|이 메뉴 선택하기를 눌러 주세요.",
      voice: "설명을 읽고 이 메뉴 선택하기를 눌러 주세요.",
      target: "#btn-select",
      allow: "#btn-other",
    },
    option: {
      caption: "필요한 옵션을 하나씩 골라 주세요. 원하는 칸을 누르면 됩니다.",
      voice: "필요한 옵션을 고르세요. 원하는 칸을 누르면 됩니다.",
      target: "[data-val]",
    },
    after: {
      caption: "더 고르려면 「메뉴 더 고르기」, 끝났으면 「선택 내용 확인」을 눌러요.",
      voice:
        "메뉴를 더 고르려면 메뉴 더 고르기를, 다 골랐으면 선택 내용 확인을 눌러 주세요.",
      target: "#btn-more, #btn-confirm",
    },
    pay: {
      caption: "내용이 맞으면 「결제하기」를 눌러 주세요.",
      voice: "결제하기 버튼을 눌러 주세요.",
      target: "#btn-pay",
    },
    payMethod: {
      caption: "결제 방법을 골라 주세요. 원하는 방법을 누르면 됩니다.",
      voice: "카드나 상품권 중에서 원하는 결제 방법을 골라 주세요.",
      target: "[data-pay]",
    },
    paying: {
      caption: "안내에 따라 결제한 뒤, 화면을 눌러 완료해요.",
      voice: "화면을 눌러 결제를 완료하세요.",
      target: "#paying-screen",
    },
    payingGift: {
      caption: "「사진첩에서 첨부하기」를 눌러|이미지를 하나 골라 주세요.",
      voice: "사진첩에서 첨부하기 버튼을 눌러 이미지를 하나 골라 주세요.",
      target: "#btn-attach",
    },
  };

  return steps;
}

function guideStep() {
  return state.guide?.steps?.[guidePhase()] || null;
}

const app = document.getElementById("app");
const brandEl = document.getElementById("kiosk-brand");
if (brandEl) brandEl.textContent = CAFE_NAME;

let currentUtterance = null; // 재생 중 소리가 끊기지 않도록 참조를 붙들어 둔다
let speakToken = 0;

function pickKoreanVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("ko"));
  return voices.find((v) => /유나|yuna/i.test(v.name)) || voices[0] || null;
}

function speak(text) {
  const ss = window.speechSynthesis;
  if (!ss) return;
  const token = ++speakToken;
  const busy = ss.speaking || ss.pending;
  if (busy) ss.cancel();

  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  u.rate = 0.9;
  const voice = pickKoreanVoice();
  if (voice) u.voice = voice;
  currentUtterance = u;
  u.onend = u.onerror = () => {
    if (currentUtterance === u) currentUtterance = null;
  };

  const go = () => {
    if (token !== speakToken) return; // 더 새로운 안내가 있으면 이 안내는 건너뜀
    ss.speak(u);
    if (ss.paused) ss.resume();
  };
  // 직전 음성을 취소한 직후 바로 읽으면 일부 브라우저에서 소리가 사라져서 잠깐 쉬었다가 읽는다
  if (busy) setTimeout(go, 120);
  else go();
}

function stopSpeak() {
  speakToken += 1; // 대기 중인 음성도 취소
  if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) {
    window.speechSynthesis.cancel();
  }
  stopClip();
  stopOpening();
}

/* ---------- 직접 녹음한 음성(audio/<이름>.mp3) ----------
 * audio 폴더에 같은 이름의 mp3가 있으면 그 파일을 재생하고,
 * 없으면 기존처럼 기기 음성(TTS)으로 읽는다. */
let voiceAudio = null;

function stopClip() {
  if (voiceAudio) {
    voiceAudio.pause();
    voiceAudio = null;
  }
}

/* audio 폴더에 실제로 있는 녹음 파일 목록 (없는 파일은 요청하지 않고 곧바로 TTS) */
const availableClips = new Set();
["tap", "dining", "menu", "detail", "option", "after", "pay", "payMethod", "paying", "payingGift", "finish"].forEach(
  (key) => {
    fetch(`./audio/${key}.mp3`, { method: "HEAD" })
      .then((res) => {
        if (res.ok) availableClips.add(key);
      })
      .catch(() => {});
  }
);

function playVoice(key, fallbackText) {
  stopSpeak();
  if (!availableClips.has(key)) {
    speak(fallbackText);
    return;
  }
  const clip = new Audio(`./audio/${key}.mp3`);
  voiceAudio = clip;
  const fallback = () => {
    if (voiceAudio !== clip) return;
    voiceAudio = null;
    speak(fallbackText);
  };
  clip.onerror = fallback;
  clip.play().catch(fallback);
}

/* ---------- 오프닝 녹음 (앱을 열 때 / 사용법 첫 화면) ----------
 * 브라우저는 화면을 한 번도 누르기 전에는 소리 자동 재생을 막는다.
 * 막히면 "소리 켜기" 안내를 띄우고, 한 번 누르면 바로 재생한다. */
const OPENING_SRC = "./채빈-오프닝.mp3"; // 사용법 첫 화면
const HOME_SRC = "./서영-연습시작.mp3"; // 홈 화면
const WRONG_MENU_SRC = "./채원-다른메뉴연습.mp3"; // 미션이 아닌 메뉴를 눌렀을 때 뜨는 「다시 골라 주세요」 창
const SUCCESS_SRC = "./성공.mp3"; // 미션 성공 화면 (짧은 효과음)
const SUCCESS_VOICE_SRC = "./수진-성공.mp3"; // 미션 성공 화면 (축하 안내 음성)
const WRONG_PAY_SRC = "./채원-다른결제방법.mp3"; // 미션과 다른 결제 방법을 눌렀을 때 뜨는 「다시 골라 주세요」 창
const INTRO_VIDEO_SRC = "./키오스쿨 오프닝.mp4"; // 앱을 켤 때 가장 먼저 재생
const CLICK_SRC = "./클릭.mp3"; // 버튼·터치 클릭 효과음
let openingClip = null; // 재생 중이거나 소리 켜기를 기다리는 클립
let openingClips = []; // 동시에/연속으로 재생 중인 클립들
let openingTimer = null; // 성공 음성 등 지연 재생 타이머
let introDone = false; // 이번 실행에서 오프닝 영상을 이미 보여 줬는지

function speakGuideIfWaiting() {
  if (!isGuide() || state.guide.spoken) return;
  const g = guideStep();
  if (!g) return;
  state.guide.spoken = true;
  playVoice(guidePhase(), g.voice);
}

function removeSoundGate() {
  document.getElementById("sound-gate")?.remove();
}

function stopOpening() {
  if (openingTimer != null) {
    clearTimeout(openingTimer);
    openingTimer = null;
  }
  const clips = openingClips.length ? openingClips : openingClip ? [openingClip] : [];
  openingClips = [];
  openingClip = null;
  for (const clip of clips) {
    try {
      clip.pause();
    } catch {
      /* ignore */
    }
  }
  removeSoundGate();
}

function finishOpeningQueue() {
  openingClips = [];
  openingClip = null;
  removeSoundGate();
  speakGuideIfWaiting();
}

function showSoundGate(clip, onReady) {
  if (document.getElementById("sound-gate")) return;
  const gate = document.createElement("button");
  gate.type = "button";
  gate.id = "sound-gate";
  gate.className = "sound-gate";
  gate.innerHTML = `
    <span class="sound-gate-icon" aria-hidden="true">🔊</span>
    <span class="sound-gate-text">화면을 눌러<br />소리를 켜 주세요</span>`;
  gate.onclick = (e) => {
    e.stopPropagation();
    removeSoundGate();
    clip.play().catch(() => onReady?.());
  };
  document.getElementById("phone").appendChild(gate);
}

/** 한 개 또는 여러 개(배열) 녹음을 순서대로 재생 */
function playOpening(srcOrList = OPENING_SRC) {
  const queue = (Array.isArray(srcOrList) ? srcOrList : [srcOrList]).filter(Boolean);
  stopOpening();
  if (!queue.length) return;

  const playAt = (index) => {
    if (index >= queue.length) {
      finishOpeningQueue();
      return;
    }
    const src = queue[index];
    const clip = new Audio(mediaSrc(src));
    openingClip = clip;
    openingClips = [clip];
    const next = () => {
      if (openingClip !== clip) return;
      playAt(index + 1);
    };
    clip.addEventListener("ended", next, { once: true });
    clip.addEventListener("error", next, { once: true });
    clip.play().catch(() => {
      if (openingClip !== clip) return;
      if (index === 0) showSoundGate(clip, next);
      else next();
    });
  };
  playAt(0);
}

/** 성공 화면: 성공.mp3가 들리기 시작한 뒤 1초 만에 수진-성공.mp3 시작 */
function playSuccessSounds() {
  stopOpening();
  const fx = new Audio(mediaSrc(SUCCESS_SRC));
  const voice = new Audio(mediaSrc(SUCCESS_VOICE_SRC));
  openingClips = [fx, voice];
  openingClip = fx;

  const startVoice = () => {
    openingTimer = null;
    if (!openingClips.includes(voice)) return;
    openingClip = voice;
    voice.play().catch(() => {});
  };

  const armVoice = () => {
    if (openingTimer != null || !openingClips.includes(fx)) return;
    openingTimer = setTimeout(startVoice, 1000);
  };

  // 재생이 실제로 시작되는 순간부터 1초를 센다 (로딩 대기 시간은 빼기)
  fx.addEventListener("playing", armVoice, { once: true });
  fx.play().catch(() => {
    if (!openingClips.includes(fx)) return;
    showSoundGate(fx, () => {
      fx.addEventListener("playing", armVoice, { once: true });
      fx.play().catch(() => {});
    });
  });
}

function mediaSrc(src) {
  return src.startsWith("data:") ? src : encodeURI(src);
}

/** 버튼을 누를 때마다 짧게 재생 (겹쳐도 되도록 매번 새 Audio) */
function playClickSound() {
  try {
    const clip = new Audio(mediaSrc(CLICK_SRC));
    clip.volume = 1;
    clip.play().catch(() => {});
  } catch {
    /* 자동 재생이 막혀도 앱 동작은 계속 */
  }
}

const CLICKABLE_SEL =
  "button, a, [data-dining], [data-menu], [data-cat], [data-val], [data-pay], #tap-area, #paying-screen";

document.getElementById("phone")?.addEventListener(
  "click",
  (e) => {
    if (e.target.closest(CLICKABLE_SEL)) playClickSound();
  },
  true
);

function proceedAfterIntro() {
  introDone = true;
  const video = document.getElementById("intro-video");
  if (video) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
  removeSoundGate();
  // 오프닝 영상 다음은 항상 「카페 키오스크 연습을 시작해 볼까요?」 튜토리얼 화면
  startTutorial();
}

/** 앱을 켤 때 가장 먼저 나오는 오프닝 영상 */
function renderIntroVideo() {
  stopSpeak();
  state.guide = null;
  app.innerHTML = `
    <div class="screen intro" id="intro-screen">
      <video
        id="intro-video"
        class="intro-video"
        playsinline
        webkit-playsinline
        preload="auto"
      >
        <source src="${mediaSrc(INTRO_VIDEO_SRC)}" type="video/mp4" />
      </video>
      <button type="button" class="intro-tap" id="btn-intro-tap" hidden>
        <span class="intro-tap-icon" aria-hidden="true">▶</span>
        <span class="intro-tap-text">화면을 눌러<br />영상을 시작해 주세요</span>
      </button>
      <button type="button" class="intro-skip" id="btn-intro-skip">건너뛰기</button>
    </div>`;

  const video = app.querySelector("#intro-video");
  const tap = app.querySelector("#btn-intro-tap");
  const skip = app.querySelector("#btn-intro-skip");
  let finished = false;
  const done = () => {
    if (finished) return;
    finished = true;
    proceedAfterIntro();
  };

  video.addEventListener("ended", done, { once: true });
  video.addEventListener("error", done, { once: true });
  skip.onclick = (e) => {
    e.stopPropagation();
    done();
  };
  tap.onclick = (e) => {
    e.stopPropagation();
    tap.hidden = true;
    video.play().catch(done);
  };

  video.play().catch(() => {
    tap.hidden = false;
  });
}

function isGuide() {
  return !!(state.guide && state.guide.on);
}

function guidePhase() {
  return state.guide?.phase || "";
}

function setPhase(phase) {
  if (!state.guide) return;
  state.guide.phase = phase;
  state.guide.spoken = false;
}

function tutorialDone() {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

function markTutorialDone() {
  localStorage.setItem(STORAGE_KEY, "1");
}

function pickMission() {
  // 미션은 항상 음료 1개 + 디저트 1개. 메뉴는 각 분류에서 무작위로 고른다.
  const drinks = MENUS.filter((m) => m.category !== "dessert");
  const desserts = MENUS.filter((m) => m.category === "dessert");
  const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
  const picked = [randomOf(drinks), randomOf(desserts)];
  state.mission = picked.map((menu) => {
    const options = {};
    getOptionSteps(menu).forEach((key) => {
      const choices = OPTION_DEFS[key].choices;
      options[key] = choices[Math.floor(Math.random() * choices.length)].value;
    });
    return { menuId: menu.id, options };
  });
  state.missionIds = state.mission.map((m) => m.menuId);
  const pays = ["카드 결제", "상품권"];
  state.missionPay = pays[Math.floor(Math.random() * pays.length)];
}

function missionFor(menuId) {
  return state.mission.find((m) => m.menuId === menuId) || null;
}

function remainingMissionIds() {
  const inCart = new Set(state.cart.map((c) => c.menuId));
  return state.missionIds.filter((id) => !inCart.has(id));
}

function missionComplete() {
  return remainingMissionIds().length === 0 && state.cart.length > 0;
}

function go(screen) {
  stopOpening(); // 화면이 바뀌면 이전 화면의 녹음은 멈춘다 (새 화면의 녹음은 렌더 중에 시작)
  state.screen = screen;
  render();
}

/** 「다시 골라 주세요」 창 띄우기. clipSrc 가 있으면 그 녹음을 함께 재생한다 */
function softMessage(msg, clipSrc) {
  state.softHint = msg;
  render();
  if (clipSrc) playOpening(clipSrc);
}

function clearHint() {
  state.softHint = "";
}

function dismissHint() {
  stopOpening();
  clearHint();
  render();
}

function resetOrder() {
  state.dining = null;
  state.category = "coffee";
  state.selectedMenu = null;
  state.optionSteps = [];
  state.optionIndex = 0;
  state.currentOptions = {};
  state.cart = [];
  state.paymentMethod = null;
  clearHint();
}

function startPractice() {
  stopSpeak();
  state.guide = null;
  resetOrder();
  pickMission();
  go("tap");
}

function startTutorial() {
  stopSpeak();
  resetOrder();
  state.mission = [];
  state.missionIds = [];
  state.missionPay = null;
  state.guide = {
    on: true,
    phase: "tap",
    spoken: false,
    steps: buildGuideSteps(),
  };
  go("tap");
}

function finishTutorial() {
  stopSpeak();
  markTutorialDone();
  state.guide = null;
  resetOrder();
  go("home");
}

function menuMark(item, className) {
  if (item.image) {
    return `<img class="${className} menu-photo" src="${escapeHtml(item.image)}" alt="" />`;
  }
  return `<span class="${className}">${item.emoji}</span>`;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 메뉴·옵션·결제 화면용: 지금 고를 항목만 영수증 미션창으로 보여 준다 */
function missionStep(label, value) {
  return `
    <div class="mission-card receipt mission-step" aria-live="polite">
      <div class="receipt-body">
        <p class="receipt-title">주문서</p>
        <p class="mission-kicker">${escapeHtml(CAFE_NAME)} · 지금 고르기</p>
        <hr class="receipt-rule" />
        <p class="mission-pay"><span class="rk">${escapeHtml(label)}</span><i class="dots" aria-hidden="true"></i><span class="rv">${escapeHtml(value)}</span></p>
      </div>
    </div>`;
}

function missionBar() {
  if (isGuide()) {
    return `<div class="mission-bar guide-mode">${escapeHtml("사용법 배우기")}<br />${escapeHtml("원하는 메뉴를 골라 보세요")}</div>`;
  }
  if (!state.mission.length) return "";
  if (["paying", "success", "card"].includes(state.screen)) return "";

  // 시작 화면에서만 메뉴·옵션·결제를 한 번에 보여 준다
  if (state.screen === "tap") {
    const items = state.mission
      .map((item) => {
        const menu = getMenuById(item.menuId);
        const opts = Object.entries(item.options)
          .map(
            ([k, v]) =>
              `<li><span class="rk">${escapeHtml(shortLabel(k))}</span><i class="dots" aria-hidden="true"></i><span class="rv">${escapeHtml(v)}</span></li>`
          )
          .join("");
        return `
        <div class="receipt-item">
          <p class="mission-name">${escapeHtml(menu.name)}</p>
          <ul class="mission-opts">${opts}</ul>
        </div>`;
      })
      .join("");
    return `
    <div class="mission-card receipt" aria-live="polite">
      <div class="receipt-body mission-fill">
        <p class="receipt-title">주문서</p>
        <p class="mission-kicker">${escapeHtml(CAFE_NAME)} · 실전 연습</p>
        <hr class="receipt-rule" />
        ${items}
        <hr class="receipt-rule double" />
        <p class="mission-pay"><span class="rk">결제 방식</span><i class="dots" aria-hidden="true"></i><span class="rv">${escapeHtml(state.missionPay === "카드 결제" ? "카드" : state.missionPay)}</span></p>
        <div class="receipt-barcode" aria-hidden="true"></div>
      </div>
    </div>`;
  }

  // 이후 화면은 지금 고를 것만 한 줄로
  if (state.screen === "menu" || state.screen === "detail" || state.screen === "afterAdd") {
    const id =
      state.screen === "detail" && state.selectedMenu
        ? state.selectedMenu.id
        : remainingMissionIds()[0];
    if (!id) return "";
    return missionStep("메뉴", getMenuById(id).name);
  }

  if (state.screen === "option") {
    const item = missionFor(state.selectedMenu?.id);
    const key = state.optionSteps[state.optionIndex];
    const value = item?.options?.[key];
    if (!value) return "";
    return missionStep(shortLabel(key), value);
  }

  if (state.screen === "pay") {
    return missionStep("결제", state.missionPay);
  }

  return "";
}

function alertModal() {
  if (!state.softHint) return "";
  return `
    <div class="alert-overlay" role="alertdialog" aria-modal="true" aria-labelledby="alert-title">
      <div class="alert-modal">
        <p class="alert-icon" aria-hidden="true">💡</p>
        <h2 id="alert-title" class="alert-title">다시 골라 주세요</h2>
        <p class="alert-body">${state.softHint
          .split("\n")
          .map((line) => `<span class="alert-line">${bal(line, 14)}</span>`)
          .join("")}</p>
        <button type="button" class="btn btn-primary btn-xl" id="btn-alert-ok">확인</button>
      </div>
    </div>`;
}

function coachBar() {
  if (!isGuide()) return "";
  const g = guideStep();
  if (!g) return "";
  return `
    <div class="coach-bar" role="status">
      <span class="coach-arrow" aria-hidden="true">👇</span>
      <p>${bal(g.caption, 12)}</p>
    </div>`;
}

/** 렌더 후: 음성 + 강조 + 잘못된 터치 막기 */
function applyGuideChrome() {
  if (!isGuide()) return;
  const g = guideStep();
  if (!g) return;

  if (!state.guide.spoken) {
    if (guidePhase() === "tap") {
      // 첫 화면 안내는 기기 음성(TTS) 대신 직접 녹음한 오프닝을 사용
      state.guide.spoken = true;
      playOpening();
    } else {
      // 다음 단계로 넘어왔다면 오프닝은 멈추고 이 단계 안내를 읽는다
      stopOpening();
      speakGuideIfWaiting();
    }
  }

  const targets = [...app.querySelectorAll(g.target)];
  if (!targets.length) return;
  if (g.allow) {
    app.querySelectorAll(g.allow).forEach((el) => el.setAttribute("data-guide-ok", "1"));
  }

  app.querySelector(".screen")?.classList.add("is-guiding");
  targets.forEach((el) => {
    el.classList.add("guide-target");
    el.setAttribute("data-guide-ok", "1");
  });

  app.querySelectorAll("button, [data-dining], #tap-area, #paying-screen").forEach((el) => {
    if (el.getAttribute("data-guide-ok") === "1") return;
    if (el.closest(".coach-bar")) return;
    el.classList.add("guide-blocked");
    const block = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      softGuideNudge();
    };
    el.addEventListener("click", block, true);
  });
}

let nudgeTimer = null;
function softGuideNudge() {
  const g = guideStep();
  if (!g) return;
  const bar = app.querySelector(".coach-bar p");
  if (bar) {
    bar.innerHTML = bal("표시된 곳을 눌러 주세요.", 12);
  }
  if (nudgeTimer) clearTimeout(nudgeTimer);
  nudgeTimer = setTimeout(() => {
    const b = app.querySelector(".coach-bar p");
    if (b && g) b.innerHTML = bal(g.caption, 12);
  }, 2200);
}

function render() {
  const map = {
    boot: renderBoot,
    home: renderHome,
    tap: renderTap,
    dining: renderDining,
    menu: renderMenu,
    detail: renderDetail,
    option: renderOption,
    afterAdd: renderAfterAdd,
    confirm: renderConfirm,
    pay: renderPay,
    paying: renderPaying,
    success: renderSuccess,
    card: renderCard,
  };
  (map[state.screen] || renderHome)();
  const phone = document.getElementById("phone");
  phone.querySelectorAll(".alert-overlay").forEach((el) => el.remove());
  if (state.softHint) {
    phone.insertAdjacentHTML("beforeend", alertModal());
    phone.querySelector("#btn-alert-ok").onclick = () => dismissHint();
  }

  requestAnimationFrame(() => {
    applyGuideChrome();
    fitOptionTitles();
    fitOrderSheet();
    fitScreen();
  });
}

/**
 * 처음 주문서(영수증)는 스크롤 없이 한눈에 보이게 맞춘다.
 * 종이가 넘치면 ① 바코드를 접고 ② 아래 안내 문구를 컴팩트하게 줄이고 ③ 영수증만 조금 줄인다.
 */
function fitOrderSheet() {
  const screen = app.querySelector(".screen.tap");
  const card = screen?.querySelector(".mission-card");
  const body = card?.querySelector(".receipt-body");
  if (!card || !body) return;

  card.style.zoom = "1";
  card.classList.remove("compact");
  screen.classList.remove("tight-idle");
  const overflows = () => body.scrollHeight > body.clientHeight + 1;
  if (!overflows()) return;

  card.classList.add("compact");
  if (!overflows()) return;

  screen.classList.add("tight-idle");
  if (!overflows()) return;

  const minZoom = 0.78;
  let zoom = 1;
  while (overflows() && zoom > minZoom) {
    zoom = Math.max(minZoom, zoom - 0.03);
    card.style.zoom = String(zoom);
  }
}

/** 내용이 화면보다 길면 글자와 버튼을 줄여 스크롤 없이 맞춘다. 처음 주문서는 칸을 늘려 맞춘다. */
function fitScreen() {
  const screen = app.querySelector(":scope > .screen");
  if (!screen || screen.classList.contains("tap") || screen.classList.contains("menu-screen") || screen.classList.contains("confirm-screen")) return;
  screen.style.zoom = "1";
  const limit = app.clientHeight;
  if (!limit) return;
  const h = screen.scrollHeight;
  if (h <= limit + 1) return;
  screen.style.zoom = String(Math.max(0.5, (limit / h) * 0.98));
}

/** 옵션 제목은 줄바꿈 없이, 칸 너비에 맞게 한 줄로 맞춘다 */
function fitOptionTitles() {
  app.querySelectorAll(".opt-title").forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    el.style.whiteSpace = "nowrap";
    let size = 34;
    const limit = parent.clientWidth;
    el.style.fontSize = size + "px";
    while (el.scrollWidth > limit && size > 18) {
      size -= 1;
      el.style.fontSize = size + "px";
    }
  });
}

function renderBoot() {
  if (!introDone) {
    renderIntroVideo();
    return;
  }
  app.innerHTML = `<div class="screen center"><p class="muted">불러오는 중…</p></div>`;
  requestAnimationFrame(() => {
    if (tutorialDone()) go("home");
    else startTutorial();
  });
}

function renderHome() {
  stopSpeak();
  state.guide = null;
  app.innerHTML = `
    <div class="screen home">
      <div class="home-hero">
        <img class="app-mark" src="./img/kiosk-logo.png" alt="" />
        <div class="home-copy">
          <h1>카페 키오스크 연습</h1>
          <p class="lead">실제 카페처럼 눌러 보며<br />주문을 연습해 보세요.</p>
        </div>
      </div>
      <div class="stack-btns">
        <button type="button" class="btn btn-primary btn-xl" id="btn-practice">연습 시작</button>
        <button type="button" class="btn btn-secondary btn-xl" id="btn-tutorial">사용법 다시 보기</button>
      </div>
    </div>`;
  app.querySelector("#btn-practice").onclick = () => startPractice();
  app.querySelector("#btn-tutorial").onclick = () => startTutorial();
  // 홈 화면(「실제 카페처럼 눌러 보며…」)에서는 직접 녹음한 안내를 재생
  playOpening(HOME_SRC);
}

function renderTap() {
  app.innerHTML = `
    <div class="screen tap" id="tap-area">
      ${missionBar()}
      
      ${coachBar()}
      <div class="kiosk-idle">
        ${state.mission.length ? "" : `<img class="app-mark" src="./img/kiosk-logo.png" alt="" />`}
        <h1>카페 키오스크 연습을<br />시작해 볼까요?</h1>
        <p class="pulse">화면을 눌러 주문을 시작하세요</p>
      </div>
    </div>`;
  app.querySelector("#tap-area").onclick = () => {
    stopOpening();
    clearHint();
    if (isGuide()) setPhase("dining");
    go("dining");
  };
}

function renderDining() {
  const diningOptions = [
    { value: "먹고 가기", icon: "🍽️", sub: "매장 안에서 먹고 가는 방법입니다." },
    { value: "포장하기", icon: "🛍️", sub: "담아서 가지고 가는 방법입니다." },
  ];
  app.innerHTML = `
    <div class="screen fill tight">
      ${missionBar()}
      ${coachBar()}
      <header class="opt-head">
        <h1 class="opt-title">${escapeHtml("드시는 방법을 골라 주세요")}</h1>
      </header>
      <div class="option-list fill-list">
        ${diningOptions
          .map(
            (d) => `
        <button type="button" class="option-btn pay-btn" data-dining="${d.value}">
          <span class="pay-top">
            <span class="pay-icon" aria-hidden="true">${d.icon}</span>
            <span class="option-label">${d.value}</span>
          </span>
          <span class="option-sub">${bal(d.sub, 22)}</span>
        </button>`
          )
          .join("")}
      </div>
    </div>`;
  app.querySelectorAll("[data-dining]").forEach((btn) => {
    btn.onclick = () => {
      state.dining = btn.dataset.dining;
      clearHint();
      if (isGuide()) setPhase("menu");
      go("menu");
    };
  });
}

function renderMenu() {
  const cat = CATEGORIES.find((c) => c.id === state.category);
  const items = MENUS.filter((m) => m.category === state.category);
  const remaining = remainingMissionIds();
  const phase = guidePhase();

  app.innerHTML = `
    <div class="screen menu-screen">
      ${missionBar()}
      
      ${coachBar()}
      <header class="screen-head compact">
        <h1>${bal("메뉴를 골라 주세요", 8)}</h1>
        <p class="cart-mini">장바구니 ${state.cart.length}개 · ${escapeHtml(state.dining || "")}</p>
      </header>
      <div class="cat-tabs" role="tablist">
        ${CATEGORIES.map(
          (c) => `
          <button type="button" class="cat-tab ${c.id === state.category ? "active" : ""}" data-cat="${c.id}" role="tab">
            ${escapeHtml(c.name)}
          </button>`
        ).join("")}
      </div>
      <p class="cat-desc">${bal(cat.desc, 22)}</p>
      <div class="menu-grid">
        ${items
          .map((m) => {
            const needed = remaining.includes(m.id);
            return `
            <button type="button" class="menu-card ${needed ? "mission-target" : ""}" data-menu="${m.id}">
              ${menuMark(m, "menu-emoji")}
              <span class="menu-name">${escapeHtml(m.name)}</span>
              <span class="menu-price">${formatPrice(m.price)}</span>
            </button>`;
          })
          .join("")}
      </div>
    </div>`;

  app.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.onclick = () => {
      state.category = btn.dataset.cat;
      render();
    };
  });

  app.querySelectorAll("[data-menu]").forEach((btn) => {
    btn.onclick = () => {
      const menu = getMenuById(btn.dataset.menu);
      if (isGuide()) {
        clearHint();
        state.selectedMenu = menu;
        setPhase("detail");
        go("detail");
        return;
      }
      const rem = remainingMissionIds();
      if (rem.length && !rem.includes(menu.id) && !state.cart.some((c) => c.menuId === menu.id)) {
        const need = rem.map((id) => getMenuById(id).name).join(", ");
        softMessage(
          `이번에는 ${withJosa(need, "을/를")} 주문하는 연습이에요.\n메뉴를 찾아 다시 눌러 보세요.`,
          WRONG_MENU_SRC
        );
        return;
      }
      clearHint();
      state.selectedMenu = menu;
      go("detail");
    };
  });
}

function renderDetail() {
  const m = state.selectedMenu;
  const phase = guidePhase();
  app.innerHTML = `
    <div class="screen tight">
      ${missionBar()}
      ${coachBar()}
      <div class="detail-card">
        ${menuMark(m, "detail-emoji")}
        <h1>${escapeHtml(m.name)}</h1>
        <p class="menu-price">${formatPrice(m.price)}</p>
        <p class="detail-desc">${bal(m.desc)}</p>
      </div>
      <div class="stack-btns">
        <button type="button" class="btn btn-primary btn-xl" id="btn-select">이 메뉴 선택하기</button>
        <button type="button" class="btn btn-secondary btn-xl" id="btn-other">다른 메뉴 보기</button>
      </div>
    </div>`;
  app.querySelector("#btn-select").onclick = () => {
    state.optionSteps = getOptionSteps(m);
    state.optionIndex = 0;
    state.currentOptions = {};
    if (isGuide()) setPhase("option");
    go("option");
  };
  app.querySelector("#btn-other").onclick = () => {
    if (isGuide()) setPhase("menu");
    go("menu");
  };
}

function renderOption() {
  const m = state.selectedMenu;
  const key = state.optionSteps[state.optionIndex];
  const def = OPTION_DEFS[key];
  const progress = `${state.optionIndex + 1} / ${state.optionSteps.length}`;
  const firstOption = state.optionIndex === 0;

  // 옵션 2단계부터는 음성 반복 방지, 자막만 짧게
  if (isGuide()) {
    if (!firstOption) {
      state.guide.spoken = true;
      state.guide.steps.option = {
        ...state.guide.steps.option,
        caption: `옵션 ${state.optionIndex + 1}단계예요. 원하는 칸을 눌러 주세요.`,
      };
    } else {
      state.guide.steps.option = {
        ...state.guide.steps.option,
        caption: "필요한 옵션을 하나씩 골라 주세요. 원하는 칸을 누르면 됩니다.",
        voice: "필요한 옵션을 고르세요. 원하는 칸을 누르면 됩니다.",
      };
    }
  }

  app.innerHTML = `
    <div class="screen fill tight">
      ${missionBar()}
      ${coachBar()}
      <header class="opt-head">
        <p class="opt-step">${escapeHtml(m.name)} · ${progress}</p>
        <h1 class="opt-title">${escapeHtml(def.title)}</h1>
        ${def.hint ? `<p class="opt-hint">${bal(def.hint, 22)}</p>` : ""}
      </header>
      <div class="option-list fill-list">
        ${def.choices
          .map(
            (c) => `
          <button type="button" class="option-btn" data-val="${escapeHtml(c.value)}">
            <span class="option-label">${escapeHtml(c.value)}</span>
            ${c.hint ? `<span class="option-sub">${bal(c.hint, 22)}</span>` : ""}
          </button>`
          )
          .join("")}
      </div>
    </div>`;

  app.querySelectorAll("[data-val]").forEach((btn) => {
    btn.onclick = () => {
      const expected = missionFor(m.id)?.options?.[def.key];
      if (!isGuide() && expected && btn.dataset.val !== expected) {
        const named = withJosa(expected, "을/를");
        const josa = named.slice(expected.length);
        softMessage(
          `이번에는 「${expected}」${josa} 고르는 연습이에요.\n다시 눌러 보세요.`
        );
        return;
      }
      state.currentOptions[def.key] = btn.dataset.val;
      if (state.optionIndex < state.optionSteps.length - 1) {
        state.optionIndex += 1;
        render();
      } else {
        state.cart.push({
          menuId: m.id,
          name: m.name,
          price: m.price,
          emoji: m.emoji,
          image: m.image || "",
          options: { ...state.currentOptions },
        });
        state.selectedMenu = null;
        if (isGuide()) setPhase("after");
        go("afterAdd");
      }
    };
  });
}

function renderAfterAdd() {
  const rem = remainingMissionIds();
  const last = state.cart[state.cart.length - 1];

  // 튜토리얼: 더 고르기 / 선택 내용 확인 두 가지를 모두 보여 주며 설명
  if (isGuide()) {
    setPhase("after");
    app.innerHTML = `
      <div class="screen fill tight">
        ${missionBar()}
        ${coachBar()}
        <div class="hero-center compact">
          <p class="hero-emoji" aria-hidden="true">🛒</p>
          <h1 class="hero-title">${escapeHtml(withJosa(last.name, "을/를"))}<br />장바구니에 담았어요</h1>
        </div>
        <div class="success-actions">
          <button type="button" class="btn btn-secondary btn-block-sm" id="btn-more">메뉴 더 고르기</button>
          <button type="button" class="btn btn-primary btn-block" id="btn-confirm">선택 내용 확인</button>
        </div>
      </div>`;
    app.querySelector("#btn-more").onclick = () => {
      setPhase("menu");
      go("menu");
    };
    app.querySelector("#btn-confirm").onclick = () => {
      setPhase("pay");
      go("confirm");
    };
    return;
  }

  if (rem.length === 0) {
    app.innerHTML = `
      <div class="screen fill tight">
        ${missionBar()}
        ${coachBar()}
        <div class="hero-center">
          <p class="hero-emoji" aria-hidden="true">🛒</p>
          <h1 class="hero-title">${escapeHtml(withJosa(last.name, "을/를"))}<br />장바구니에 담았어요</h1>
          <p class="hero-sub">미션 메뉴를<br />모두 담았습니다.</p>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="btn-confirm">선택 내용 확인</button>
      </div>`;
    app.querySelector("#btn-confirm").onclick = () => go("confirm");
    return;
  }

  const nextNames = rem.map((id) => getMenuById(id).name).join(", ");
  app.innerHTML = `
    <div class="screen fill tight">
      ${missionBar()}
      ${coachBar()}
      <div class="hero-center">
        <p class="hero-emoji" aria-hidden="true">🛒</p>
        <h1 class="hero-title">${escapeHtml(withJosa(last.name, "을/를"))}<br />장바구니에 담았어요</h1>
        <p class="hero-sub">이제 <strong>${escapeHtml(withJosa(nextNames, "을/를"))}</strong><br />이어서 골라 주세요.</p>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="btn-more">메뉴 더 고르기</button>
    </div>`;
  app.querySelector("#btn-more").onclick = () => {
    const next = getMenuById(rem[0]);
    if (next) state.category = next.category;
    go("menu");
  };
}

function optionsListHtml(options) {
  return Object.entries(options)
    .map(
      ([k, v]) =>
        `<li><span>${escapeHtml(shortLabel(k))}</span><strong>${escapeHtml(v)}</strong></li>`
    )
    .join("");
}

function shortLabel(key) {
  const map = {
    size: "크기",
    acidity: "산미",
    decaf: "디카페인",
    syrup: "시럽",
    pearl: "펄",
    shot: "샷",
    topping: "토핑",
    temp: "온도",
    straw: "빨대",
    carrier: "캐리어",
    cup: "컵",
    warm: "데우기",
    fork: "포크",
    pack: "포장",
  };
  return map[key] || key;
}

function renderConfirm() {
  if (isGuide()) setPhase("pay");
  const total = state.cart.reduce((s, c) => s + c.price, 0);
  app.innerHTML = `
    <div class="screen confirm-screen">
      ${missionBar()}
      ${coachBar()}
      <header class="screen-head">
        <h1>선택한 내용</h1>
        <p class="muted">${escapeHtml(state.dining || "")}</p>
      </header>
      <div class="confirm-list">
        ${state.cart
          .map(
            (c) => `
          <article class="confirm-item">
            <div class="confirm-top">
              ${menuMark(c, "menu-emoji sm")}
              <div>
                <h2>${escapeHtml(c.name)}</h2>
                <p>${formatPrice(c.price)}</p>
              </div>
            </div>
            <ul class="opt-summary">${optionsListHtml(c.options)}</ul>
          </article>`
          )
          .join("")}
      </div>
      <p class="total">합계 <strong>${formatPrice(total)}</strong></p>
      <div class="stack-btns">
        <button type="button" class="btn btn-primary btn-xl" id="btn-pay">결제하기</button>
        <button type="button" class="btn btn-secondary" id="btn-redo">다시 선택하기</button>
      </div>
    </div>`;
  app.querySelector("#btn-pay").onclick = () => {
    if (isGuide()) setPhase("payMethod");
    go("pay");
  };
  app.querySelector("#btn-redo").onclick = () => {
    if (isGuide()) {
      softGuideNudge();
      return;
    }
    state.cart = [];
    go("menu");
  };
}

function renderPay() {
  if (isGuide()) setPhase("payMethod");
  const payOptions = [
    { value: "카드 결제", icon: "💳", sub: "신용카드나 체크카드로 돈을 내는 방법입니다." },
    { value: "상품권", icon: "🎫", sub: "미리 정해진 금액만큼 쓸 수 있는 이용권입니다." },
  ];
  app.innerHTML = `
    <div class="screen fill tight">
      ${missionBar()}
      ${coachBar()}
      <header class="opt-head">
        <h1 class="opt-title">${escapeHtml("결제 방법을 골라 주세요")}</h1>
      </header>
      <div class="option-list fill-list">
        ${payOptions
          .map(
            (p) => `
        <button type="button" class="option-btn pay-btn" data-pay="${p.value}">
          <span class="pay-top">
            <span class="pay-icon" aria-hidden="true">${p.icon}</span>
            <span class="option-label">${p.value}</span>
          </span>
          <span class="option-sub">${bal(p.sub, 22)}</span>
        </button>`
          )
          .join("")}
      </div>
    </div>`;
  app.querySelectorAll("[data-pay]").forEach((btn) => {
    btn.onclick = () => {
      if (!isGuide() && state.missionPay && btn.dataset.pay !== state.missionPay) {
        const named = withJosa(state.missionPay, "을/를");
        const josa = named.slice(state.missionPay.length);
        softMessage(
          `이번에는 「${state.missionPay}」${josa} 고르는 연습이에요.\n다시 눌러 보세요.`,
          WRONG_PAY_SRC
        );
        return;
      }
      state.paymentMethod = btn.dataset.pay;
      if (isGuide()) setPhase("paying");
      go("paying");
    };
  });
}

function renderPaying() {
  if (state.paymentMethod === "상품권") {
    renderPayingGift();
    return;
  }
  if (isGuide()) setPhase("paying");
  app.innerHTML = `
    <div class="screen fill tight paying" id="paying-screen">
      ${coachBar()}
      <div class="hero-center">
        <p class="hero-emoji" aria-hidden="true">💳</p>
        <h1 class="hero-title">카드를 꽂거나<br />가까이 대 주세요</h1>
        <p class="hero-sub">${bal("실제 키오스크에서는 카드 단말기에 카드를 꽂거나 가까이 대면 됩니다.")}</p>
      </div>
      <p class="pulse">화면을 누르면 결제가 완료됩니다</p>
    </div>`;
  app.querySelector("#paying-screen").onclick = () => go("success");
}

/** 상품권 결제: 사진첩에서 이미지를 하나 첨부하면(어떤 이미지든) 결제 완료로 처리한다 */
function renderPayingGift() {
  if (isGuide()) setPhase("payingGift");
  app.innerHTML = `
    <div class="screen fill tight paying gift" id="gift-screen">
      ${coachBar()}
      <div class="hero-center">
        <p class="hero-emoji" id="gift-emoji" aria-hidden="true">🎫</p>
        <div class="gift-preview" id="gift-preview" hidden>
          <img id="gift-img" alt="첨부한 상품권 이미지" />
        </div>
        <h1 class="hero-title" id="gift-title">상품권 이미지를<br />첨부해 주세요</h1>
        <p class="hero-sub" id="gift-sub">${bal("사진첩에서 이미지를 하나 골라 첨부하면 결제가 완료돼요.")}</p>
      </div>
      <label class="btn btn-primary btn-xl attach-btn" id="btn-attach" for="gift-input">
        <span aria-hidden="true">🖼️</span>&nbsp;사진첩에서 첨부하기
      </label>
      <input class="file-hidden" type="file" id="gift-input" accept="image/*" />
    </div>`;

  const input = app.querySelector("#gift-input");
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (file.type && !file.type.startsWith("image/")) {
      input.value = "";
      softMessage("이미지(사진)만 첨부할 수 있어요.\n사진첩에서 사진을 골라 주세요.");
      return;
    }
    attachGiftImage(file, input);
  };
}

function attachGiftImage(file, input) {
  input.disabled = true;
  stopSpeak();

  const url = URL.createObjectURL(file);
  const preview = app.querySelector("#gift-preview");
  const img = app.querySelector("#gift-img");
  const emoji = app.querySelector("#gift-emoji");
  const title = app.querySelector("#gift-title");
  const sub = app.querySelector("#gift-sub");
  const btn = app.querySelector("#btn-attach");
  const coach = app.querySelector(".coach-bar");

  img.onload = () => {
    emoji.style.display = "none";
    preview.hidden = false;
  };
  img.onerror = () => {
    // 브라우저가 미리보기를 못 그리는 형식(예: 일부 HEIC)이어도 첨부 자체는 인정한다
    preview.hidden = true;
    emoji.style.display = "";
    emoji.textContent = "✅";
  };
  img.src = url;

  title.innerHTML = "결제가<br />완료되었어요!";
  sub.innerHTML = bal("상품권 이미지가 첨부되어 결제가 처리되었어요.");
  if (btn) btn.style.display = "none";
  if (coach) coach.style.display = "none";

  // 화면을 누르면 결제 완료 화면으로 넘어간다
  const screen = app.querySelector("#gift-screen");
  const pulse = document.createElement("p");
  pulse.className = "pulse";
  pulse.textContent = "화면을 누르면 다음으로 넘어갑니다";
  screen.appendChild(pulse);
  screen.onclick = () => {
    URL.revokeObjectURL(url);
    go("success");
  };
}

function renderSuccess() {
  if (isGuide()) {
    stopSpeak();
    playVoice("finish", "잘하셨어요. 이제 혼자 연습해 볼 수 있어요.");
    app.innerHTML = `
      <div class="screen fill tight">
        <div class="hero-center">
          <p class="hero-emoji" aria-hidden="true">👍</p>
          <h1 class="hero-title">사용법을<br />배웠어요!</h1>
          <p class="hero-lead">아주 잘하셨어요.</p>
          <p class="hero-sub">이제 홈에서 「연습 시작」을 눌러<br />혼자 주문 연습을 해 보세요.</p>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="btn-home">홈으로 가기</button>
      </div>`;
    app.querySelector("#btn-home").onclick = () => finishTutorial();
    return;
  }

  app.innerHTML = `
    <div class="screen fill tight">
      <div class="hero-center compact">
        <p class="hero-emoji" aria-hidden="true">🎉</p>
        <h1 class="hero-title">성공!</h1>
        <p class="hero-lead">카페 주문을 완료했습니다.</p>
        <hr class="hero-rule" />
        <p class="hero-para strong">아주 잘하셨어요.</p>
        <p class="hero-para">실제 카페에서도<br />이 순서대로 천천히 따라 하면<br />주문할 수 있어요.</p>
      </div>
      <div class="success-actions">
        <button type="button" class="btn btn-primary btn-block" id="btn-card">사용법 카드 받기</button>
        <button type="button" class="btn btn-secondary btn-block-sm" id="btn-again">다시 연습하기</button>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost-box" id="btn-tut">사용법 다시 보기</button>
          <button type="button" class="btn btn-ghost-box" id="btn-home">처음으로</button>
        </div>
      </div>
    </div>`;
  // 「성공!」 화면: 성공.mp3 직후, 1초 뒤 수진-성공.mp3
  playSuccessSounds();
  app.querySelector("#btn-card").onclick = () => go("card");
  app.querySelector("#btn-again").onclick = () => startPractice();
  app.querySelector("#btn-tut").onclick = () => startTutorial();
  app.querySelector("#btn-home").onclick = () => {
    resetOrder();
    go("home");
  };
}

function orderFlowSvg() {
  const font = "Apple SD Gothic Neo, Noto Sans KR, sans-serif";
  const steps = [
    ["1", "화면 누르기", iconTap()],
    ["2", "먹고 · 포장", iconDine()],
    ["3", "메뉴 고르기", iconMenu()],
    ["4", "설명 읽기", iconRead()],
    ["5", "옵션 선택", iconOptions()],
    ["6", "결제하기", iconPay()],
    ["7", "결제 방법", iconMethod()],
    ["8", "결제 완료", iconDone()],
  ];
  // 2열 × 4행: 칸 하나에 번호 · 그림 · 글자를 가로로 배치해 카드를 가득 채운다
  const cw = 190;
  const ch = 82;
  const gapX = 10;
  const gapY = 8;
  const cols = 2;
  const width = cols * cw + (cols - 1) * gapX;
  const height = 4 * ch + 3 * gapY;
  const cells = steps
    .map(([n, label, icon], i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * (cw + gapX);
      const y = row * (ch + gapY);
      const cy = y + ch / 2;
      const arrow =
        col < cols - 1
          ? `<path d="M${x + cw + 2} ${cy - 6} l6 6 l-6 6" fill="none" stroke="#C45C26" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
          : "";
      return `
        <g>
          <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="14" fill="#FFFFFF" stroke="#E4D0C0" stroke-width="1.6"/>
          <circle cx="${x + 20}" cy="${cy}" r="13" fill="#C45C26"/>
          <text x="${x + 20}" y="${cy + 6}" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800" font-family="${font}">${n}</text>
          <g transform="translate(${x + 40}, ${y + 9}) scale(0.8)">${icon}</g>
          <text x="${x + 142}" y="${cy + 6}" text-anchor="middle" fill="#2A1F1A" font-size="17" font-weight="800" font-family="${font}">${label}</text>
          ${arrow}
        </g>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="화면을 누르고, 먹고 가기나 포장을 고른 뒤, 메뉴와 설명을 보고, 옵션을 고르고, 결제한 다음 완료하는 순서">${cells}</svg>`;
}

function iconTap() {
  return `
    <rect x="16" y="2" width="40" height="56" rx="6" fill="#F4FBF7" stroke="#5C3D2E" stroke-width="2.6"/>
    <rect x="22" y="9" width="28" height="32" rx="3" fill="#D7EEE2"/>
    <circle cx="36" cy="24" r="5" fill="none" stroke="#C45C26" stroke-width="2.4"/>
    <circle cx="36" cy="24" r="1.7" fill="#C45C26"/>
    <circle cx="36" cy="50" r="2.2" fill="#5C3D2E"/>
    <path d="M46 30c9 4 16 14 12 24-8 3-18-2-20-9" fill="#F6C9AE" stroke="#5C3D2E" stroke-width="2.4" stroke-linejoin="round"/>`;
}

function iconDine() {
  return `
    <path d="M4 18 h24 l-2 34 H6 Z" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M28 24 h8 a8 8 0 0 1 0 16 h-7" fill="none" stroke="#5C3D2E" stroke-width="2.5"/>
    <rect x="44" y="22" width="24" height="30" rx="4" fill="#F3C07A" stroke="#5C3D2E" stroke-width="2.5"/>
    <path d="M50 22 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke="#5C3D2E" stroke-width="2.5"/>`;
}

function iconMenu() {
  return `
    <rect x="2" y="6" width="30" height="26" rx="5" fill="#2F7A5C"/>
    <rect x="40" y="6" width="30" height="26" rx="5" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.4"/>
    <rect x="2" y="40" width="30" height="26" rx="5" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.4"/>
    <rect x="40" y="40" width="30" height="26" rx="5" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.4"/>`;
}

function iconRead() {
  return `
    <rect x="12" y="4" width="48" height="64" rx="6" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.6"/>
    <rect x="22" y="16" width="28" height="6" rx="2" fill="#C45C26"/>
    <rect x="22" y="30" width="28" height="5" rx="2" fill="#CDB9A8"/>
    <rect x="22" y="42" width="20" height="5" rx="2" fill="#CDB9A8"/>
    <rect x="22" y="54" width="26" height="5" rx="2" fill="#CDB9A8"/>`;
}

function iconOptions() {
  return `
    <rect x="2" y="4" width="68" height="16" rx="8" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.3"/>
    <circle cx="14" cy="12" r="4" fill="none" stroke="#5C3D2E" stroke-width="2"/>
    <rect x="2" y="28" width="68" height="16" rx="8" fill="#2F7A5C"/>
    <circle cx="14" cy="36" r="4" fill="#FFFFFF"/>
    <rect x="2" y="52" width="68" height="16" rx="8" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.3"/>
    <circle cx="14" cy="60" r="4" fill="none" stroke="#5C3D2E" stroke-width="2"/>`;
}

function iconPay() {
  return `
    <rect x="2" y="16" width="68" height="40" rx="12" fill="#C45C26"/>
    <circle cx="36" cy="36" r="8" fill="#FFFFFF"/>`;
}

function iconMethod() {
  return `
    <rect x="0" y="16" width="36" height="26" rx="4" fill="#2C4A6E"/>
    <rect x="0" y="22" width="36" height="6" fill="#E8C98A"/>
    <rect x="5" y="34" width="12" height="3" rx="1" fill="#D6E2F0"/>
    <rect x="42" y="8" width="28" height="52" rx="4" fill="#FFFFFF" stroke="#5C3D2E" stroke-width="2.4"/>
    <path d="M48 20 h16 M48 28 h16 M48 36 h16 M48 44 h12" stroke="#2A1F1A" stroke-width="3" stroke-linecap="round"/>`;
}

function iconDone() {
  return `
    <circle cx="36" cy="36" r="28" fill="#2F7A5C"/>
    <path d="M20 37 l11 11 22-22" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function renderCard() {
  app.innerHTML = `
    <div class="screen card-screen">
      <div class="guide-card" id="guide-card">
        <p class="brand">${escapeHtml(CAFE_NAME)}</p>
        <h1>카페 키오스크 사용 순서</h1>
        <p class="card-note">천천히 따라 하면 괜찮아요!</p>
        <div class="order-picture">${orderFlowSvg()}</div>
      </div>
      <div class="stack-btns">
        <button type="button" class="btn btn-primary btn-xl" id="btn-save">사진첩에 저장</button>
        <button type="button" class="btn btn-secondary" id="btn-home2">처음으로 돌아가기</button>
      </div>
    </div>`;
  app.querySelector("#btn-save").onclick = () => saveGuideCard();
  app.querySelector("#btn-home2").onclick = () => {
    resetOrder();
    go("home");
  };
}

function loadSvg(svg) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" })
    );
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("순서 그림을 만들지 못했습니다."));
    };
    img.src = url;
  });
}

async function saveGuideCard() {
  let picture;
  try {
    picture = await loadSvg(orderFlowSvg());
  } catch {
    return;
  }
  const canvas = document.createElement("canvas");
  const w = 720;
  const imgW = w - 64;
  const imgH = Math.round(
    imgW * (picture.naturalHeight / picture.naturalWidth)
  );
  const imgY = 210;
  const h = imgY + imgH + 48;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FFF8F0";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#5C3D2E";
  ctx.font = "600 28px sans-serif";
  ctx.fillText(CAFE_NAME, 48, 64);
  ctx.font = "700 40px sans-serif";
  ctx.fillStyle = "#2A1F1A";
  ctx.fillText("카페 키오스크 사용 순서", 48, 120);

  ctx.font = "600 28px sans-serif";
  ctx.fillStyle = "#8B5A3C";
  ctx.fillText("천천히 따라 하면 괜찮아요!", 48, 170);

  ctx.drawImage(picture, 32, imgY, imgW, imgH);

  const link = document.createElement("a");
  link.download = "카페-키오스크-사용순서.png";
  link.href = canvas.toDataURL("image/png");
  link.click();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = "이미지를 저장했어요. 사진첩(다운로드)에서 확인해 주세요.";
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2800);
}

render();
