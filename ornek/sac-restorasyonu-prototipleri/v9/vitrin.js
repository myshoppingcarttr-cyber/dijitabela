const quickPanel = document.querySelector("[data-quick-panel]");
if (quickPanel) {
  const searchInput = quickPanel.querySelector("[data-quick-query]");
  const links = [...quickPanel.querySelectorAll("[data-quick-item]")];
  const empty = quickPanel.querySelector("[data-quick-empty]");
  const result = quickPanel.querySelector("[data-quick-result]");
  let opener;

  function normalizeSearch(value) {
    return value.toLocaleLowerCase("tr-TR").normalize("NFD")
      .replace(/\p{Diacritic}/gu, "").replaceAll("ı", "i");
  }
  function filterLinks() {
    const query = normalizeSearch(searchInput.value.trim()).split(/\s+/);
    let count = 0;
    for (const item of links) {
      const text = normalizeSearch(item.textContent);
      item.hidden = !query.every((word) => text.includes(word));
      if (!item.hidden) count += 1;
    }
    empty.hidden = count > 0;
    result.textContent = count + " sayfa bulundu.";
  }
  function openFinder(source) {
    if (document.querySelector("dialog[open]")) return;
    opener = source;
    searchInput.value = "";
    filterLinks();
    quickPanel.showModal();
    searchInput.focus();
  }
  document.querySelector("[data-quick-open]").addEventListener("click", (event) => {
    openFinder(event.currentTarget);
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openFinder(document.activeElement);
    }
  });
  searchInput.addEventListener("input", filterLinks);
  searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown") return;
    const firstVisible = links.find((item) => !item.hidden);
    if (firstVisible) {
      event.preventDefault();
      firstVisible.querySelector("a").focus();
    }
  });
  quickPanel.addEventListener("click", (event) => {
    if (event.target.closest("a[href]")) quickPanel.close();
  });
  quickPanel.addEventListener("close", () => opener?.focus({ preventScroll: true }));
}

const stages = document.querySelector("[data-chapters]");
if (stages) {
  const controls = [...stages.querySelectorAll("[data-chapter]")];
  const panels = [...stages.querySelectorAll("[data-chapter-panel]")];
  for (const control of controls) {
    control.addEventListener("click", () => {
      for (const button of controls) {
        button.setAttribute("aria-pressed", String(button === control));
      }
      for (const panel of panels) {
        panel.hidden = panel.dataset.chapterPanel !== control.dataset.chapter;
      }
    });
  }
}
