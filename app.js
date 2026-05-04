const sourceRows = [
  ["", "국가(사이트)", "KR", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ["", "언어", "KR", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", ""],
  ["", "포맷/산출물", "얼리버드", "", "", "", "", "", "", "", "상세페이지 오픈", "", "", "", "", "", "", "", "", "", "", "", "영상공개", "", "", "", "", "", ""],
  ["", "", "얼리버드 오가닉", "", "", "", "", "", "", "", "사이트", "", "", "", "", "오가닉", "", "", "", "", "", "", "사이트", "오가닉", "", "", "", "", ""],
  ["", "", "콜로소 공계 피드", "", "스토리", "연사용 공계 피드", "", "카카오톡", "코스카드 썸네일", "EDM", "상세페이지", "메인배너", "큐레이션 배너", "포맷 전용 페이지", "", "피드", "", "스토리", "연사용 공계 피드", "", "EDM", "광고", "상세페이지 수정", "콜로소 공계 피드", "", "스토리", "연사용 오가닉", "", "광고"],
  ["", "", "1:1", "4:5", "", "1:1", "4:5", "", "", "", "", "", "", "메인 페이지 ", "개별 상세 페이지", "1:1", "4:5", "", "1:1", "4:5", "", "", "", "1:1", "4:5", "", "1:1", "4:5", ""],
];

const siteLanguageOptions = [
  { site: "KR", language: "KO" },
  { site: "JP", language: "JO" },
  { site: "GL", language: "EN" },
  { site: "GL", language: "ZH-TW" },
  { site: "GL", language: "TH" },
];

const els = {
  siteFilter: document.getElementById("siteFilter"),
  languageFilter: document.getElementById("languageFilter"),
  formatFilter: document.getElementById("formatFilter"),
  selectedScope: document.getElementById("selectedScope"),
  taskCount: document.getElementById("taskCount"),
  taskList: document.getElementById("taskList"),
};

const items = buildItems(sourceRows);

function buildItems(rows) {
  const baseItems = [];
  const carry = {
    format: "",
    group: "",
    output: "",
  };

  for (let column = 2; column < rows[0].length; column += 1) {
    carry.format = rows[2][column] || carry.format;
    carry.group = rows[3][column] || carry.group;
    carry.output = rows[4][column] || carry.output;

    const size = rows[5][column] || "";

    if (!carry.format || !carry.output) continue;

    baseItems.push({
      format: carry.format,
      group: carry.group,
      output: carry.output.trim(),
      size: size.trim(),
    });
  }

  return siteLanguageOptions.flatMap((option) =>
    baseItems.map((item) => ({
      site: option.site,
      language: option.language,
      ...item,
    }))
  );
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function fillSelect(select, values) {
  const current = select.value;
  const options = ["전체", ...values];

  select.innerHTML = options
    .map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
    .join("");

  if (options.includes(current)) select.value = current;
}

function renderSiteOptions() {
  fillSelect(els.siteFilter, unique(siteLanguageOptions.map((item) => item.site)));
}

function renderLanguageOptions() {
  const site = els.siteFilter.value;
  fillSelect(
    els.languageFilter,
    unique(
      siteLanguageOptions
        .filter((item) => site === "전체" || item.site === site)
        .map((item) => item.language)
    )
  );
}

function renderFormatOptions() {
  const site = els.siteFilter.value;
  const language = els.languageFilter.value;
  fillSelect(
    els.formatFilter,
    unique(
      items
        .filter(
          (item) =>
            (site === "전체" || item.site === site) &&
            (language === "전체" || item.language === language)
        )
        .map((item) => item.format)
    )
  );
}

function getSelectedItems() {
  return items.filter(
    (item) =>
      (els.siteFilter.value === "전체" || item.site === els.siteFilter.value) &&
      (els.languageFilter.value === "전체" || item.language === els.languageFilter.value) &&
      (els.formatFilter.value === "전체" || item.format === els.formatFilter.value)
  );
}

function renderList() {
  const selectedItems = getSelectedItems();
  els.selectedScope.textContent = `${els.siteFilter.value} · ${els.languageFilter.value} · ${els.formatFilter.value}`;
  els.taskCount.textContent = `${selectedItems.length}개`;

  if (!selectedItems.length) {
    els.taskList.innerHTML = `<div class="empty-state">등록된 업무 구조가 없습니다</div>`;
    return;
  }

  els.taskList.innerHTML = selectedItems
    .map(
      (item, index) => `
        <article class="task-card">
          <div class="task-number">${index + 1}</div>
          <div class="task-body">
            <h3>${escapeHtml(item.output)}</h3>
            <dl>
              <div>
                <dt>구분</dt>
                <dd>${escapeHtml(item.group || "-")}</dd>
              </div>
              <div>
                <dt>규격</dt>
                <dd>${escapeHtml(item.size || "-")}</dd>
              </div>
            </dl>
          </div>
        </article>
      `
    )
    .join("");
}

function renderAll() {
  renderSiteOptions();
  renderLanguageOptions();
  renderFormatOptions();
  renderList();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

els.siteFilter.addEventListener("change", () => {
  renderLanguageOptions();
  renderFormatOptions();
  renderList();
});
els.languageFilter.addEventListener("change", () => {
  renderFormatOptions();
  renderList();
});
els.formatFilter.addEventListener("change", renderList);

renderAll();
