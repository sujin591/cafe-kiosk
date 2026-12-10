/** 카페 키오스크 연습 — 메뉴·옵션·카테고리 데이터 */

export const CAFE_NAME = "키오스쿨";

export const CATEGORIES = [
  { id: "coffee", name: "커피", desc: "커피콩으로 만든 음료입니다." },
  {
    id: "noncoffee",
    name: "논커피",
    desc: "커피가 들어가지 않은 음료입니다.",
  },
  { id: "tea", name: "티", desc: "찻잎이나 과일로 우려낸 차 음료입니다." },
  {
    id: "smoothie",
    name: "스무디/프라페",
    desc: "과일·우유·얼음 등을 갈아 만든 차가우면서 걸쭉한 음료입니다.",
  },
  {
    id: "ade",
    name: "에이드/주스",
    desc: "에이드는 과즙에 탄산을 넣은 음료, 주스는 과일을 갈아 만든 음료입니다.",
  },
  {
    id: "shake",
    name: "쉐이크",
    desc: "우유와 아이스크림 등을 섞어 만든 부드럽고 달콤한 음료입니다.",
  },
  {
    id: "dessert",
    name: "디저트",
    desc: "케이크, 와플, 쿠키처럼 곁들여 먹는 간식입니다.",
  },
];

const BUBBLE_IDS = new Set(["c12", "n11"]);
const WARMABLE_IDS = new Set(["d05", "d06"]);

export function hasPearlOption(menuId) {
  return BUBBLE_IDS.has(menuId);
}

export function hasWarmOption(menuId) {
  return WARMABLE_IDS.has(menuId);
}

/** @type {Array<{id:string, category:string, name:string, price:number, desc:string, emoji:string}>} */
export const MENUS = [
  // 커피
  { id: "c01", category: "coffee", name: "아메리카노", price: 4000, emoji: "☕", image: "./img/americano.png", desc: "커피콩으로 진하게 내린 커피에 물을 섞어 만든 음료입니다." },
  { id: "c02", category: "coffee", name: "카페라떼", price: 4500, emoji: "🥛", image: "./img/cafe-latte.png", desc: "커피에 우유를 섞어 부드럽게 만든 음료입니다." },
  { id: "c03", category: "coffee", name: "바닐라라떼", price: 5000, emoji: "🍦", image: "./img/vanilla-latte.png", desc: "카페라떼에 바닐라 향 시럽을 넣은 달콤한 커피입니다." },
  { id: "c04", category: "coffee", name: "헤이즐넛라떼", price: 5000, emoji: "🌰", image: "./img/hazelnut-latte.png", desc: "카페라떼에 헤이즐넛(견과) 향 시럽을 넣은 커피입니다." },
  { id: "c05", category: "coffee", name: "카푸치노", price: 4500, emoji: "☁️", image: "./img/cappuccino.png", desc: "커피 위에 거품 우유를 올린, 거품이 풍성한 커피입니다." },
  { id: "c06", category: "coffee", name: "카라멜마끼아또", price: 5500, emoji: "🍮", image: "./img/caramel-macchiato.png", desc: "커피와 우유에 카라멜 소스를 올린 달콤한 커피입니다." },
  { id: "c07", category: "coffee", name: "카페모카", price: 5000, emoji: "🍫", image: "./img/cafe-mocha.png", desc: "커피에 초콜릿 맛을 더한 달콤한 음료입니다." },
  { id: "c08", category: "coffee", name: "돌체라떼", price: 5200, emoji: "🍯", image: "./img/dolce-latte.png", desc: "연유를 넣어 달콤하고 부드러운 커피입니다." },
  { id: "c09", category: "coffee", name: "콜드브루", price: 4500, emoji: "🧊", image: "./img/coldbrew.png", desc: "찬물로 오래 우려낸 부드러운 커피입니다." },
  { id: "c10", category: "coffee", name: "콜드브루 라떼", price: 5000, emoji: "🧊", image: "./img/coldbrew-latte.png", desc: "콜드브루 커피에 우유를 섞어 만든 부드러운 커피입니다." },
  { id: "c11", category: "coffee", name: "흑당 카페라떼", price: 5500, emoji: "🟤", image: "./img/black-sugar-latte.png", desc: "검은 설탕(흑당) 시럽을 넣은 달콤한 카페라떼입니다." },
  { id: "c12", category: "coffee", name: "흑당 버블 카페라떼", price: 6000, emoji: "🧋", image: "./img/black-sugar-bubble-latte.png", desc: "흑당 카페라떼에 쫄깃한 펄(버블)을 넣은 음료입니다." },
  { id: "c13", category: "coffee", name: "달고나라떼", price: 5500, emoji: "✨", image: "./img/dalgona-latte.png", desc: "달고나(설탕 과자) 맛을 더한 달콤한 라떼입니다." },
  { id: "c14", category: "coffee", name: "아샷추", price: 4500, emoji: "🍵", image: "./img/iced-tea-shot.png", desc: "아이스티에 커피(샷)를 넣은 음료입니다." },
  // 논커피
  { id: "n01", category: "noncoffee", name: "토피넛라떼", price: 5000, emoji: "🥜", image: "./img/toffee-nut-latte.png", desc: "달콤한 캐러멜과 견과 향을 넣은, 커피가 없는 라떼입니다." },
  { id: "n02", category: "noncoffee", name: "초코라떼", price: 4800, emoji: "🍫", image: "./img/chocolate-latte.png", desc: "초콜릿과 우유를 섞어 만든, 커피가 들어가지 않은 음료입니다." },
  { id: "n03", category: "noncoffee", name: "딸기라떼", price: 5000, emoji: "🍓", image: "./img/strawberry-latte.png", desc: "딸기와 우유를 섞어 만든 달콤한 음료입니다." },
  { id: "n04", category: "noncoffee", name: "녹차라떼(말차라떼)", price: 5000, emoji: "🟢", image: "./img/green-tea-latte.png", desc: "녹차(말차) 가루와 우유를 섞어 만든 부드러운 음료입니다." },
  { id: "n05", category: "noncoffee", name: "곡물라떼", price: 4800, emoji: "🌾", image: "./img/grain-latte.png", desc: "여러 곡물 가루와 우유를 섞어 만든 고소한 음료입니다." },
  { id: "n06", category: "noncoffee", name: "고구마라떼", price: 4800, emoji: "🍠", image: "./img/sweet-potato-latte.png", desc: "고구마와 우유를 섞어 만든 달콤하고 부드러운 음료입니다." },
  { id: "n07", category: "noncoffee", name: "밀크티", price: 4500, emoji: "🧋", image: "./img/milk-tea.png", desc: "홍차에 우유를 넣어 만든, 커피가 없는 차 음료입니다." },
  { id: "n08", category: "noncoffee", name: "흑당라떼", price: 5000, emoji: "🟤", image: "./img/brown-sugar-latte.png", desc: "흑당 시럽과 우유를 섞어 만든 달콤한 음료입니다." },
  { id: "n09", category: "noncoffee", name: "망고라떼", price: 5000, emoji: "🥭", image: "./img/mango-latte.png", desc: "망고 맛과 우유를 섞어 만든 달콤한 음료입니다." },
  { id: "n10", category: "noncoffee", name: "블루베리라떼", price: 5000, emoji: "🫐", image: "./img/blueberry-latte.png", desc: "블루베리 맛과 우유를 섞어 만든 달콤한 음료입니다." },
  { id: "n11", category: "noncoffee", name: "타로버블티", price: 5500, emoji: "🟣", image: "./img/taro-bubble-tea.png", desc: "타로(토란) 맛 음료에 쫄깃한 펄이 들어 있는 음료입니다." },
  // 티
  { id: "t01", category: "tea", name: "캐모마일티", price: 4000, emoji: "🌼", image: "./img/chamomile-tea.png", desc: "캐모마일 꽃으로 우려낸, 향긋하고 부드러운 차입니다." },
  { id: "t02", category: "tea", name: "생강차", price: 4000, emoji: "🫚", image: "./img/ginger-tea.png", desc: "생강을 넣어 만든, 따뜻하고 알싸한 맛의 차입니다." },
  { id: "t03", category: "tea", name: "매실차", price: 4000, emoji: "🫒", image: "./img/plum-tea.png", desc: "매실로 만든, 새콤달콤한 차입니다." },
  { id: "t04", category: "tea", name: "페퍼민트", price: 4000, emoji: "🌿", image: "./img/peppermint.png", desc: "민트 잎으로 우려낸, 상쾌한 향의 차입니다." },
  { id: "t05", category: "tea", name: "아이스티", price: 3500, emoji: "🧊", image: "./img/iced-tea.png", desc: "차를 차갑게 식혀 시원하게 마시는 음료입니다." },
  { id: "t06", category: "tea", name: "레몬티", price: 4200, emoji: "🍋", image: "./img/lemon-tea.png", desc: "차에 레몬을 넣어 상큼한 맛을 낸 차입니다." },
  { id: "t07", category: "tea", name: "유자티", price: 4200, emoji: "🟨", image: "./img/yuja-tea.png", desc: "유자(향긋한 과일)를 넣어 만든 달콤한 차입니다." },
  { id: "t08", category: "tea", name: "자몽티", price: 4200, emoji: "🍊", image: "./img/grapefruit-tea.png", desc: "자몽을 넣어 만든 상큼한 차입니다." },
  { id: "t09", category: "tea", name: "히비스커스", price: 4000, emoji: "🌺", image: "./img/hibiscus-tea.png", desc: "히비스커스 꽃으로 우려낸, 새콤하고 붉은색의 차입니다." },
  { id: "t10", category: "tea", name: "뱅쇼", price: 5500, emoji: "🍷", image: "./img/mulled-wine.png", desc: "과일과 향신료를 넣어 따뜻하게 끓인 음료입니다." },
  { id: "t11", category: "tea", name: "쌍화차", price: 4500, emoji: "🫖", image: "./img/ssanghwa-tea.png", desc: "여러 한약재를 넣어 끓인, 든든하고 따뜻한 차입니다." },
  // 스무디/프라페
  { id: "s01", category: "smoothie", name: "민트초코프라페", price: 5800, emoji: "🧊", image: "./img/mint-choco-frappe.png", desc: "민트와 초콜릿, 얼음·우유를 갈아 만든 달콤한 음료입니다." },
  { id: "s02", category: "smoothie", name: "초코자바칩프라페", price: 6000, emoji: "🍪", image: "./img/choco-chip-frappe.png", desc: "초콜릿과 초코칩, 얼음·우유를 갈아 만든 달콤한 음료입니다." },
  { id: "s03", category: "smoothie", name: "쿠키초코프라페", price: 5800, emoji: "🍪", image: "./img/cookie-choco-frappe.png", desc: "쿠키와 초콜릿, 얼음·우유를 갈아 만든 달콤한 음료입니다." },
  { id: "s04", category: "smoothie", name: "피스타치오프라페", price: 6200, emoji: "🟢", image: "./img/pistachio-frappe.png", desc: "피스타치오(견과)와 얼음·우유를 갈아 만든 고소한 음료입니다." },
  { id: "s05", category: "smoothie", name: "딸기스무디", price: 5500, emoji: "🍓", image: "./img/strawberry-smoothie.png", desc: "딸기와 얼음을 갈아 만든 차가우면서 걸쭉한 음료입니다." },
  { id: "s06", category: "smoothie", name: "망고스무디", price: 5500, emoji: "🥭", image: "./img/mango-smoothie.png", desc: "망고와 얼음을 갈아 만든 차가우면서 걸쭉한 음료입니다." },
  { id: "s07", category: "smoothie", name: "블루베리스무디", price: 5500, emoji: "🫐", image: "./img/blueberry-smoothie.png", desc: "블루베리와 얼음을 갈아 만든 차가우면서 걸쭉한 음료입니다." },
  { id: "s08", category: "smoothie", name: "플레인요거트스무디", price: 5800, emoji: "🥛", image: "./img/plain-yogurt-smoothie.png", desc: "요거트와 얼음을 갈아 만든 상큼하고 걸쭉한 음료입니다." },
  { id: "s09", category: "smoothie", name: "딸기요거트스무디", price: 5800, emoji: "🍓", image: "./img/strawberry-yogurt-smoothie.png", desc: "딸기와 요거트, 얼음을 갈아 만든 상큼한 음료입니다." },
  { id: "s10", category: "smoothie", name: "망고요거트스무디", price: 5800, emoji: "🥭", image: "./img/mango-yogurt-smoothie.png", desc: "망고와 요거트, 얼음을 갈아 만든 상큼한 음료입니다." },
  { id: "s11", category: "smoothie", name: "블루베리요거트스무디", price: 5800, emoji: "🫐", image: "./img/blueberry-yogurt-smoothie.png", desc: "블루베리와 요거트, 얼음을 갈아 만든 상큼한 음료입니다." },
  // 에이드/주스
  { id: "a01", category: "ade", name: "토마토주스", price: 5000, emoji: "🍅", image: "./img/tomato-juice.png", desc: "토마토를 짜거나 갈아 만든 주스입니다." },
  { id: "a02", category: "ade", name: "바나나주스", price: 5000, emoji: "🍌", image: "./img/banana-juice.png", desc: "바나나를 갈아 만든 부드러운 주스입니다." },
  { id: "a03", category: "ade", name: "수박주스", price: 5000, emoji: "🍉", image: "./img/watermelon-juice.png", desc: "수박을 갈아 만든 시원한 주스입니다." },
  { id: "a04", category: "ade", name: "키위주스", price: 5200, emoji: "🥝", image: "./img/kiwi-juice.png", desc: "키위를 갈아 만든 상큼한 주스입니다." },
  { id: "a05", category: "ade", name: "당근주스", price: 5000, emoji: "🥕", image: "./img/carrot-juice.png", desc: "당근을 짜거나 갈아 만든 주스입니다." },
  { id: "a06", category: "ade", name: "레몬에이드", price: 4800, emoji: "🍋", image: "./img/lemon-ade.png", desc: "레몬과 탄산을 넣어 시원하고 상큼한 음료입니다." },
  { id: "a07", category: "ade", name: "자몽에이드", price: 4800, emoji: "🍊", image: "./img/grapefruit-ade.png", desc: "자몽과 탄산을 넣어 시원하고 상큼한 음료입니다." },
  { id: "a08", category: "ade", name: "망고에이드", price: 5000, emoji: "🥭", image: "./img/mango-ade.png", desc: "망고와 탄산을 넣어 달콤하고 시원한 음료입니다." },
  { id: "a09", category: "ade", name: "유자에이드", price: 4800, emoji: "🟨", image: "./img/yuja-ade.png", desc: "유자와 탄산을 넣어 향긋하고 시원한 음료입니다." },
  { id: "a10", category: "ade", name: "청포도에이드", price: 5000, emoji: "🍇", image: "./img/green-grape-ade.png", desc: "청포도와 탄산을 넣어 달콤하고 시원한 음료입니다." },
  { id: "a11", category: "ade", name: "블루레몬에이드", price: 5200, emoji: "💙", image: "./img/blue-lemon-ade.png", desc: "파란 빛깔의 레몬 맛 에이드로, 시원하고 상큼한 음료입니다." },
  // 쉐이크
  { id: "k01", category: "shake", name: "밀크쉐이크", price: 5500, emoji: "🥤", image: "./img/milkshake.png", desc: "우유와 아이스크림을 섞어 만든 부드럽고 달콤한 음료입니다." },
  { id: "k02", category: "shake", name: "커피밀크쉐이크", price: 5800, emoji: "☕", image: "./img/coffee-milkshake.png", desc: "밀크쉐이크에 커피 맛을 더한 음료입니다." },
  { id: "k03", category: "shake", name: "쿠키밀크쉐이크", price: 6000, emoji: "🍪", image: "./img/cookie-milkshake.png", desc: "밀크쉐이크에 쿠키를 넣어 섞은 달콤한 음료입니다." },
  // 디저트
  { id: "d01", category: "dessert", name: "얼그레이 케이크", price: 6000, emoji: "🍰", image: "./img/earl-grey-cake.png", desc: "얼그레이(향긋한 홍차) 맛이 나는 케이크입니다." },
  { id: "d02", category: "dessert", name: "초코생크림케이크", price: 6000, emoji: "🎂", image: "./img/choco-cream-cake.png", desc: "초콜릿과 생크림으로 만든 달콤한 케이크입니다." },
  { id: "d03", category: "dessert", name: "딸기요거트케이크", price: 6500, emoji: "🍓", image: "./img/strawberry-yogurt-cake.png", desc: "딸기와 요거트 맛이 나는 상큼한 케이크입니다." },
  { id: "d04", category: "dessert", name: "티라미수", price: 6500, emoji: "🍮", image: "./img/tiramisu.png", desc: "커피에 적신 과자와 크림으로 만든 케이크입니다." },
  { id: "d05", category: "dessert", name: "크로플", price: 5500, emoji: "🧇", image: "./img/croffle.png", desc: "크루아상 반죽을 와플 기계에 구워 만든 디저트입니다." },
  { id: "d06", category: "dessert", name: "시나몬애플와플", price: 5800, emoji: "🍎", image: "./img/cinnamon-apple-waffle.png", desc: "시나몬(계피)과 사과를 올린 와플입니다." },
  { id: "d07", category: "dessert", name: "쫀득쿠키", price: 3500, emoji: "🍪", image: "./img/chewy-cookie.png", desc: "겉은 바삭하고 속은 쫀득한 쿠키입니다." },
  { id: "d08", category: "dessert", name: "치즈케이크", price: 6000, emoji: "🧀", image: "./img/cheesecake.png", desc: "치즈로 만든 부드럽고 고소한 케이크입니다." },
  { id: "d09", category: "dessert", name: "바닐라마카롱", price: 2800, emoji: "🍥", image: "./img/vanilla-macaron.png", desc: "바닐라 맛의 작고 달콤한 과자입니다." },
];

export const OPTION_DEFS = {
  size: {
    key: "size",
    title: "크기를 골라 주세요",
    choices: [
      { value: "스몰", hint: "작은 크기입니다." },
      { value: "미듐", hint: "보통 크기입니다." },
      { value: "라지", hint: "큰 크기입니다." },
    ],
  },
  acidity: {
    key: "acidity",
    title: "산미 정도를 골라 주세요",
    hint: "산미는 커피에서 느껴지는 새콤한 맛을 말합니다.",
    choices: [
      { value: "산미 적게", hint: "새콤한 맛이 약합니다." },
      { value: "보통", hint: "적당한 새콤함이 있습니다." },
      { value: "산미 강하게", hint: "새콤한 맛이 더 잘 느껴집니다." },
    ],
  },
  decaf: {
    key: "decaf",
    title: "디카페인 여부를 골라 주세요",
    hint: "디카페인은 카페인이 적거나 거의 없는 커피를 말합니다.",
    choices: [
      { value: "일반 커피", hint: "보통 커피입니다." },
      { value: "디카페인", hint: "카페인이 부담스러운 분들이 선택할 수 있습니다." },
    ],
  },
  syrup: {
    key: "syrup",
    title: "시럽을 골라 주세요",
    hint: "시럽은 음료를 더 달게 만드는 액체입니다.",
    choices: [
      { value: "시럽 없음", hint: "달게 만들지 않습니다." },
      { value: "시럽 추가", hint: "음료를 더 달게 만듭니다." },
    ],
  },
  pearl: {
    key: "pearl",
    title: "펄을 골라 주세요",
    hint: "펄은 음료 안에 들어가는 쫄깃한 알갱이입니다.",
    choices: [
      { value: "펄 없음" },
      { value: "펄 추가" },
    ],
  },
  shot: {
    key: "shot",
    title: "샷 추가를 골라 주세요",
    hint: "샷은 진한 커피 원액입니다.|샷 추가는 커피 맛을 더 진하게 하는 것입니다.",
    choices: [
      { value: "샷 추가 안 함" },
      { value: "샷 추가" },
    ],
  },
  topping: {
    key: "topping",
    title: "토핑을 골라 주세요",
    hint: "토핑은 음료 위에 추가로 올리는 재료입니다.",
    choices: [
      { value: "토핑 없음" },
      { value: "휘핑크림", hint: "부드러운 크림입니다." },
      { value: "초코칩", hint: "작은 초콜릿 조각입니다." },
      { value: "카라멜", hint: "달콤한 소스입니다." },
    ],
  },
  temp: {
    key: "temp",
    title: "뜨겁게 마실까요, 차갑게 마실까요?",
    hint: "따뜻하게 마실지, 시원하게 마실지 고릅니다.",
    choices: [
      { value: "뜨겁게" },
      { value: "차갑게" },
    ],
  },
  straw: {
    key: "straw",
    title: "빨대가 필요하신가요?",
    choices: [{ value: "빨대 필요 있음" }, { value: "빨대 필요 없음" }],
  },
  carrier: {
    key: "carrier",
    title: "캐리어가 필요하신가요?",
    hint: "캐리어는 여러 잔의 음료를 담아 들고 갈 수 있는 종이 받침입니다.",
    choices: [{ value: "캐리어 필요 있음" }, { value: "캐리어 필요 없음" }],
  },
  cup: {
    key: "cup",
    title: "컵을 골라 주세요",
    choices: [
      { value: "텀블러 사용", hint: "내가 가져온 컵에 음료를 담습니다." },
      { value: "일회용 컵 사용", hint: "카페에서 제공하는 컵에 음료를 담습니다." },
    ],
  },
  warm: {
    key: "warm",
    title: "데워서 받을까요?",
    hint: "데워서 받기는 디저트를 따뜻하게 데워서 받는 것입니다.",
    choices: [
      { value: "데워서 받기" },
      { value: "그냥 받기" },
    ],
  },
  fork: {
    key: "fork",
    title: "포크가 필요하신가요?",
    hint: "포크는 케이크나 디저트를 먹을 때 사용하는 도구입니다.",
    choices: [{ value: "포크 필요" }, { value: "포크 필요 없음" }],
  },
  pack: {
    key: "pack",
    title: "매장에서 먹을까요, 포장할까요?",
    choices: [
      { value: "매장에서 먹기" },
      { value: "포장해서 가져가기" },
    ],
  },
};

export function getOptionSteps(menu) {
  const cat = menu.category;
  if (cat === "coffee") {
    const steps = ["size", "acidity", "decaf", "syrup"];
    if (hasPearlOption(menu.id)) steps.push("pearl");
    steps.push("shot", "topping", "straw", "carrier", "cup");
    return steps;
  }
  if (cat === "noncoffee") {
    const steps = ["size", "syrup"];
    if (hasPearlOption(menu.id)) steps.push("pearl");
    steps.push("topping", "straw", "carrier", "cup");
    return steps;
  }
  if (cat === "tea") return ["size", "temp", "straw", "carrier", "cup"];
  if (cat === "smoothie" || cat === "shake") {
    return ["size", "topping", "straw", "carrier", "cup"];
  }
  if (cat === "ade") return ["size", "straw", "carrier", "cup"];
  if (cat === "dessert") {
    const steps = [];
    if (hasWarmOption(menu.id)) steps.push("warm");
    steps.push("fork"); // 먹고 가기/포장은 주문 초반에 이미 선택하므로 여기서는 묻지 않음
    return steps;
  }
  return ["size"];
}

export function formatPrice(n) {
  return n.toLocaleString("ko-KR") + "원";
}

/**
 * 긴 설명을 위·아래 두 줄의 글자 수가 비슷하도록 나눈다.
 * 띄어쓰기 위치에서만 자르고, 쉼표 뒤에서 끊을 수 있으면 우선한다.
 * 짧은 문장(maxSingle 이하)은 한 줄로 둔다.
 */
const PROTECTED_PHRASES = [
  "이 메뉴 선택하기",
  "다른 메뉴 보기",
  "메뉴 더 고르기",
  "선택 내용 확인",
  "사용법 다시 보기",
  "카드 결제",
  "먹고 가기",
];

export function balanceLines(text, maxSingle = 15) {
  // "앞줄|뒷줄" 처럼 | 가 있으면 그 위치에서 직접 줄을 나눈다
  if (String(text).includes("|")) {
    return String(text)
      .split("|")
      .map((s) => s.trim());
  }
  const clean = String(text).trim();
  if (clean.length <= maxSingle) return [clean];
  // 버튼 이름·「」 안의 말은 줄 중간에서 끊지 않는다 (공백 → 줄바꿈 금지 공백)
  let protectedText = clean;
  PROTECTED_PHRASES.forEach((p) => {
    protectedText = protectedText.split(p).join(p.replace(/ /g, "\u00A0"));
  });
  protectedText = protectedText.replace(/「[^」]*」/g, (m) => m.replace(/ /g, "\u00A0"));
  const words = protectedText.split(/ +/);
  if (words.length < 2) return [clean];

  let best = null;
  for (let i = 1; i < words.length; i += 1) {
    const left = words.slice(0, i).join(" ");
    const right = words.slice(i).join(" ");
    let cost = Math.abs(left.length - right.length);
    if (/[,，]$/.test(left)) cost -= 2;
    if (/[.!?]$/.test(left)) cost -= 6; // 문장이 끝나는 곳에서 끊기 // 쉼표 뒤는 자연스러운 쉼
    if (right.length <= 3) cost += 6;
    // "수 있는", "것 같은" 처럼 앞말에 붙어야 하는 말이 줄 맨 앞에 오지 않게
    if (/^(수|것|등|때|뒤|후)\s/.test(right)) cost += 8;
    if (/(^|\s)(수|것|등|때)$/.test(left)) cost += 8;
    if (/(^|\s)[가-힣]$/.test(left) && left.length > 1) cost += 3; // 한두 글자만 아랫줄에 남는 것은 피함
    if (!best || cost < best.cost) best = { cost, left, right };
  }
  return [best.left, best.right];
}

/** 받침 유무에 따라 조사를 붙인다. (예: 크로플 + 을/를 → 크로플을) */
export function withJosa(word, pair) {
  const [withBatchim, withoutBatchim] = pair.split("/");
  const hangul = String(word).replace(/[^가-힣]/g, "");
  const last = hangul.charCodeAt(hangul.length - 1);
  if (!last) return word + withoutBatchim;
  const hasBatchim = (last - 0xac00) % 28 !== 0;
  return word + (hasBatchim ? withBatchim : withoutBatchim);
}

export function getMenuById(id) {
  return MENUS.find((m) => m.id === id);
}

export const TUTORIAL_STEPS = [
  {
    title: "시작하기",
    text: "화면을 눌러 주문을 시작해요.",
    voice: "화면을 눌러 주문을 시작하세요.",
  },
  {
    title: "먹고 가기 / 포장하기",
    text: "먼저 매장에서 먹고 갈지, 포장할지 선택해요.",
    voice: "먹고 갈지 포장할지 선택하세요.",
  },
  {
    title: "카테고리",
    text: "위쪽 카테고리를 눌러 메뉴 종류를 바꿔 볼 수 있어요.",
    voice: "위쪽 카테고리를 눌러 메뉴 종류를 바꿔 보세요.",
  },
  {
    title: "메뉴 고르기",
    text: "원하는 음료나 디저트를 눌러 주세요.",
    voice: "원하는 메뉴를 눌러 주세요.",
  },
  {
    title: "메뉴 설명",
    text: "메뉴를 누르면 어떤 음식인지 설명이 나와요. 설명을 읽고 「이 메뉴 선택하기」를 눌러 주세요.",
    voice: "설명을 읽고 이 메뉴 선택하기를 눌러 주세요.",
  },
  {
    title: "옵션 · 장바구니",
    text: "필요한 옵션을 고른 뒤, 장바구니에 담아요.",
    voice: "필요한 옵션을 고른 뒤 장바구니에 담으세요.",
  },
  {
    title: "메뉴 두 개일 때",
    text: "메뉴를 두 개 고를 때는, 하나를 담은 뒤 「메뉴 더 고르기」를 눌러 이어서 고르면 돼요.",
    voice: "메뉴를 두 개 고를 때는, 하나를 담은 뒤 메뉴 더 고르기를 누르세요.",
  },
  {
    title: "결제",
    text: "다 골랐으면 결제하기를 누르고, 결제 방법을 고르면 돼요.",
    voice: "결제하기 버튼을 누르고 결제 방법을 선택하세요.",
  },
];
