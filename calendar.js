const DAY_MS = 86400000;
const ANCHOR = Date.UTC(2026, 8, 11);

const months = {
  en: ["Meskerem","Tikimit","Hidar","Tahsas","Tir","Yekatit","Megabit","Miyazya","Ginbot","Sene","Hamle","Nehasse","Pagume"],
  am: ["መስከረም","ጥቅምት","ኅዳር","ታኅሣሥ","ጥር","የካቲት","መጋቢት","ሚያዝያ","ግንቦት","ሰኔ","ሐምሌ","ነሐሴ","ጳጉሜ"]
};
const weekdays = {
  en: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
  am: ["እሑድ","ሰኞ","ማክሰኞ","ረቡዕ","ሐሙስ","አርብ","ቅዳሜ"]
};

let language = "am";
let selected = gregorianToEthiopian(new Date());

function pagumeLength(year) {
  return year % 4 === 3 ? 6 : 5;
}

function ethiopianYearLength(year) {
  return 360 + pagumeLength(year);
}

function dayNumber(date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

function gregorianToEthiopian(date) {
  let diff = Math.round((dayNumber(date) - ANCHOR) / DAY_MS);
  let year = 2019;

  while (diff >= ethiopianYearLength(year)) {
    diff -= ethiopianYearLength(year);
    year += 1;
  }
  while (diff < 0) {
    year -= 1;
    diff += ethiopianYearLength(year);
  }

  let month = 1;
  while (diff >= (month === 13 ? pagumeLength(year) : 30)) {
    diff -= month === 13 ? pagumeLength(year) : 30;
    month += 1;
  }
  return { year, month, day: diff + 1 };
}

function ethiopianToGregorian(year, month, day) {
  let diff = day - 1;
  if (month > 1) {
    diff += (month - 1) * 30;
  }
  if (year >= 2019) {
    for (let y = 2019; y < year; y += 1) diff += ethiopianYearLength(y);
  } else {
    for (let y = year; y < 2019; y += 1) diff -= ethiopianYearLength(y);
  }
  return new Date(ANCHOR + diff * DAY_MS);
}

function monthLength(year, month) {
  return month === 13 ? pagumeLength(year) : 30;
}

function formatGregorian(date) {
  return new Intl.DateTimeFormat(language === "am" ? "en-US" : "en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric"
  }).format(date);
}

function specialDay(month, day) {
  const labels = language === "am"
    ? {
        "1-1": "አዲስ አመት", "1-17": "መስቀል", "3-28": "ክብረ ሓዊ",
        "5-11": "ጥምቀት", "13-6": "መድኃኒዓለም"
      }
    : {
        "1-1": "New Year", "1-17": "Meskel", "3-28": "St. Gabriel",
        "5-11": "Epiphany", "13-6": "Enkutatash Extra"
      };
  return labels[`${month}-${day}`] || "";
}

function render() {
  const { year, month } = selected;
  document.getElementById("monthTitle").textContent = language === "am"
    ? months.am[month - 1]
    : months.en[month - 1];
  document.getElementById("monthYearLabel").textContent =
    language === "am" ? `የኢትዮጵያ ዓመት ${year}` : `ETHIOPIAN YEAR ${year}`;

  document.getElementById("weekdays").innerHTML = weekdays[language]
    .map(name => `<div class="weekday">${name}</div>`).join("");
  document.getElementById("monthList").innerHTML = months[language]
    .map((name, i) => `<button type="button" class="month-item ${i + 1 === month ? "active" : ""}" data-month="${i + 1}">${name}</button>`).join("");

  const firstGregorian = ethiopianToGregorian(year, month, 1);
  const startOffset = firstGregorian.getUTCDay();
  const count = monthLength(year, month);
  const today = gregorianToEthiopian(new Date());
  let html = "";

  for (let i = 0; i < 42; i += 1) {
    const day = i - startOffset + 1;
    if (day < 1 || day > count) {
      html += `<div class="day-cell empty"></div>`;
      continue;
    }
    const gregorian = ethiopianToGregorian(year, month, day);
    const isToday = today.year === year && today.month === month && today.day === day;
    const special = specialDay(month, day);
    const weekday = gregorian.getUTCDay();
    html += `<div class="day-cell has-date ${weekday === 0 || weekday === 6 ? "weekend" : ""} ${isToday ? "today" : ""} ${special ? "special-day" : ""}" role="gridcell">
      <span class="day-number">${day}</span>
      ${special ? `<span class="special-label">${special}</span>` : ""}
      <span class="gregorian-tiny">${gregorian.getUTCMonth() + 1}/${gregorian.getUTCDate()}</span>
    </div>`;
  }
  document.getElementById("calendarGrid").innerHTML = html;

  const season = month >= 1 && month <= 3 ? (language === "am" ? "የክረምት" : "Kiremt")
    : month <= 6 ? (language === "am" ? "የጸደይ" : "Tseday")
    : month <= 9 ? (language === "am" ? "የበጋ" : "Bega")
    : (language === "am" ? "የክረምት" : "Kiremt");
  document.getElementById("seasonLabel").textContent = language === "am" ? "ወቅት" : "Season";
  document.getElementById("seasonName").textContent = season;
  document.getElementById("yearNameLabel").textContent = language === "am" ? "የበረከት ዓመት" : "Year of grace";
  const evangelists = language === "am"
    ? ["ዮሐንስ","ማቴዎስ","ማርቆስ","ሉቃስ"]
    : ["John","Matthew","Mark","Luke"];
  document.getElementById("evangelistName").textContent = evangelists[((year % 4) + 4) % 4];

  renderToday();
  updateLanguageLabels();
}

function renderToday() {
  const now = new Date();
  const today = gregorianToEthiopian(now);
  document.getElementById("todayEthDay").textContent = today.day;
  document.getElementById("todayEthMonth").textContent = months[language][today.month - 1];
  document.getElementById("todayEthYear").textContent = today.year;
  document.getElementById("todayGreg").textContent = formatGregorian(now);
}

function updateLanguageLabels() {
  document.getElementById("brandEyebrow").textContent = language === "am" ? "ዓመታት እና ወቅቶች" : "YEARS AND SEASONS";
  document.getElementById("brandTitle").textContent = language === "am" ? "ኢትዮጵያ" : "ETHIOPIA";
  document.getElementById("todayLabel").textContent = language === "am" ? "ዛሬ" : "Today";
  document.getElementById("languageIcon").textContent = language === "am" ? "EN" : "አማ";
}

function moveMonth(delta) {
  let { year, month } = selected;
  month += delta;
  if (month < 1) { year -= 1; month = 13; }
  if (month > 13) { year += 1; month = 1; }
  selected = { year, month, day: 1 };
  render();
}

document.getElementById("prevMonth").addEventListener("click", () => moveMonth(-1));
document.getElementById("nextMonth").addEventListener("click", () => moveMonth(1));
document.getElementById("todayButton").addEventListener("click", () => {
  selected = gregorianToEthiopian(new Date());
  render();
});
document.getElementById("languageButton").addEventListener("click", () => {
  language = language === "am" ? "en" : "am";
  document.documentElement.lang = language;
  render();
});
document.getElementById("monthList").addEventListener("click", event => {
  const button = event.target.closest("[data-month]");
  if (!button) return;
  selected.month = Number(button.dataset.month);
  selected.day = 1;
  render();
});

render();
