const menuButton = document.querySelector("[data-menu]");

if (menuButton) {
  const menu = document.getElementById(menuButton.getAttribute("aria-controls"));
  function setMenu(open) {
    menu.toggleAttribute("data-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  }
  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") === "false");
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenu(false);
      menuButton.focus();
    }
  });
}

const maps = document.querySelector("[data-map]");
if (maps) {
  const iframe = maps.querySelector("iframe");
  const options = [...maps.querySelectorAll("[data-view]")];
  for (const option of options) {
    option.addEventListener("click", () => {
      if (option.getAttribute("aria-pressed") === "true") return;
      const isStreet = option.dataset.view === "street";
      iframe.title = isStreet ? "Google Street View · Örnek sokak" : "Google Haritalar · Örnek konum";
      iframe.src = isStreet ? maps.dataset.streetUrl : maps.dataset.mapUrl;
      for (const button of options) {
        button.setAttribute("aria-pressed", String(button === option));
      }
    });
  }
}

const contact = document.querySelector("[data-contact]");
if (contact) {
  const topic = contact.elements.namedItem("konu");
  const requestedTopic = new URLSearchParams(window.location.search).get("konu");
  if ([...topic.options].some((option) => option.value === requestedTopic)) {
    topic.value = requestedTopic;
  }
  contact.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contact.reportValidity()) return;
    const summary = contact.querySelector("[data-summary]");
    const mode = contact.elements.namedItem("bicim").value;
    const period = contact.elements.namedItem("zaman").value;
    summary.querySelector("[data-summary-text]").textContent =
      topic.selectedOptions[0].textContent + " · " + mode + " · " + period;
    summary.hidden = false;
    summary.focus();
  });
}

const dialog = document.querySelector("[data-photo-dialog]");
if (dialog) {
  for (const trigger of document.querySelectorAll("[data-gallery]")) {
    trigger.addEventListener("click", () => {
      const image = trigger.querySelector("img").cloneNode();
      image.loading = "eager";
      dialog.querySelector("h2").textContent = trigger.dataset.gallery;
      dialog.querySelector("[data-photo-caption]").textContent = trigger.dataset.galleryCaption;
      dialog.querySelector("[data-photo-target]").replaceChildren(image);
      dialog.showModal();
    });
  }
}

const tour = document.querySelector("[data-tour]");
if (tour) {
  const stage = tour.querySelector("[data-pano]");
  const tools = tour.querySelector("[data-pano-tools]");
  const state = tour.querySelector("[data-tour-status]");
  const start = tour.querySelector("[data-start-tour]");
  const cover = start.closest(".tour-cover");
  const viewerStage = document.createElement("div");
  viewerStage.className = "viewer-viewport";
  stage.prepend(viewerStage);
  let viewer;
  const initial = { pitch: -5, yaw: -120, hfov: 101 };

  function showError() {
    if (viewer) viewer.destroy();
    viewer = undefined;
    start.disabled = false;
    cover.hidden = false;
    tools.hidden = true;
    state.textContent = "360° görüntü bu tarayıcıda açılamadı. Örnek fotoğrafları klinik galerisinde inceleyebilirsiniz.";
    stage.dataset.state = "error";
  }

  start.addEventListener("click", () => {
    if (!window.pannellum) {
      showError();
      return;
    }
    state.textContent = "360° görüntü yükleniyor…";
    stage.dataset.state = "loading";
    start.disabled = true;
    cover.hidden = true;
    try {
      viewer = window.pannellum.viewer(viewerStage, {
        type: "equirectangular",
        panorama: stage.dataset.source,
        autoLoad: true,
        showControls: true,
        showFullscreenCtrl: false,
        orientationOnByDefault: false,
        mouseZoom: "fullscreenonly",
        keyboardZoom: true,
        ...initial
      });
      viewer.on("load", () => {
        stage.dataset.state = "ready";
        tools.hidden = false;
        state.textContent = "Görüntüyü sürükleyin veya yön tuşları ile gezin.";
        tools.querySelector("button").focus({ preventScroll: true });
      });
      viewer.on("error", showError);
    } catch {
      showError();
    }
  });
  for (const turn of tools.querySelectorAll("[data-turn]")) {
    turn.addEventListener("click", () => {
      if (!viewer) return;
      viewer.setYaw(viewer.getYaw() + Number(turn.dataset.turn));
    });
  }
  tools.querySelector("[data-reset]").addEventListener("click", () => {
    if (viewer) viewer.lookAt(initial.pitch, initial.yaw, initial.hfov, 330);
  });
  tools.querySelector("[data-fullscreen]").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (tour.requestFullscreen) await tour.requestFullscreen();
      else if (viewer) viewer.toggleFullscreen();
    } catch {
      state.textContent = "Tam ekran açılamadı. Görüntüyü bu alanda gezebilirsiniz.";
    }
  });
  document.addEventListener("fullscreenchange", () => {
    tools.querySelector("[data-fullscreen]").textContent =
      document.fullscreenElement ? "Tam ekranı kapat" : "Tam ekran";
    if (viewer) viewer.resize();
  });
}


const blogLibrary = document.querySelector("[data-library]");
if (blogLibrary) {
  const filters = [...blogLibrary.querySelectorAll("[data-blog-filter]")];
  const cards = [...blogLibrary.querySelectorAll("[data-blog-card]")];
  const status = blogLibrary.querySelector("[data-library-status]");
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const category = filter.dataset.blogFilter;
      for (const button of filters) {
        button.setAttribute("aria-pressed", String(button === filter));
      }
      let count = 0;
      for (const card of cards) {
        const matches = category === "hepsi" || card.dataset.blogCard === category;
        card.hidden = !matches;
        count += Number(matches);
      }
      status.textContent = count + " yazı gösteriliyor.";
    });
  }
}
