"use strict";

const comparisons = document.querySelector("[data-pick]");
if (comparisons) {
  const buttons = [...comparisons.querySelectorAll("button")];
  const cards = [...document.querySelectorAll("[data-method-card]")];
  const status = document.querySelector("[data-pick-status]");
  const selected = [];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const key = button.dataset.method;
      const position = selected.indexOf(key);
      if (position >= 0) {
        selected.splice(position, 1);
      } else {
        if (selected.length === 2) selected.shift();
        selected.push(key);
      }
      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(selected.includes(option.dataset.method)));
      }
      for (const card of cards) {
        card.hidden = selected.length > 0 && !selected.includes(card.dataset.methodCard);
      }
      status.textContent = selected.length
        ? buttons.filter(option => selected.includes(option.dataset.method)).map(option => option.textContent).join(" ve ") + " gösteriliyor."
        : "Tüm seçenekler gösteriliyor.";
    });
  }
}

function fillList(list, values) {
  list.replaceChildren(...values.map(text => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
}

async function copyList(list, status) {
  const desired = [...list.querySelectorAll("li")].map(item => "• " + item.textContent).join("\n");
  if (!desired) return;
  try {
    await navigator.clipboard.writeText(desired);
    status.textContent = "Liste kopyalandı.";
  } catch {
    const selected = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(list);
    selected.removeAllRanges();
    selected.addRange(range);
    status.textContent = "Liste seçildi. Kopyalama kısa yolunu kullanabilirsiniz.";
  }
}

const notes = document.querySelector("[data-notes]");
if (notes) {
  const prompts = {
    donor: ["Donör alanım nasıl değerlendirilecek?", "Önerilen yöntem ve kapsamı hangi bulgular belirliyor?"],
    hairline: ["Çizgi yüksekliği ve şakak geçişi nasıl belirlenecek?", "İlerideki saç kaybı bu plana dahil mi?"],
    risk: ["Benim için hangi riskler öne çıkıyor?", "Saç ekimi dışında hangi seçenekler değerlendirilebilir?"],
    follow: ["İlk kontrol hangi tarihte?", "Dönüşte bir endişem olursa hangi ekibe ulaşacağım?"],
  };
  const list = notes.querySelector("[data-note-list]");
  const status = notes.querySelector("[data-copy-status]");
  const copy = notes.querySelector("[data-copy-notes]");
  function updateNotes() {
    const questions = [...notes.querySelectorAll("input:checked")].flatMap(item => prompts[item.value]);
    fillList(list, questions);
    status.textContent = questions.length ? "" : "Bir konu seçtiğinizde sorular burada görünecek.";
    copy.disabled = questions.length === 0;
  }
  notes.addEventListener("change", updateNotes);
  copy.addEventListener("click", () => copyList(list, status));
}

const route = document.querySelector("[data-route]");
if (route) {
  const list = route.querySelector("[data-route-list]");
  const status = route.querySelector("[data-copy-status]");
  function updateRoute() {
    const travel = route.querySelector('input[name="arrival"]:checked').value === "travel";
    const translate = route.querySelector("[data-translation]").checked;
    const checklist = [
      "Kliniğin adresini ve görüşme saatini teyit edin.",
      ...(travel ? ["Bilet almadan önce işlem ve ilk kontrol tarihlerini netleştirin.", "Konaklama ve transfer kapsamını yazılı olarak öğrenin."] : []),
      ...(translate ? ["Görüşme ve bilgilendirme için tercih ettiğiniz dili klinikle teyit edin."] : []),
      "Görüşmede donör alan, plan ve takip adımlarını sorun.",
      "İlk kontrolün gününü ve ulaşacağınız kanalı not alın.",
    ];
    fillList(list, checklist);
    status.textContent = "";
  }
  route.addEventListener("change", updateRoute);
  route.querySelector("[data-copy-route]").addEventListener("click", () => copyList(list, status));
}


const intake = document.querySelector("[data-intake]");
if (intake) {
  intake.addEventListener("submit", event => {
    event.preventDefault();
    const preferences = new FormData(intake);
    const summary = intake.querySelector("[data-intake-result]");
    summary.textContent = preferences.get("format") + " · " + preferences.get("subject") + ". Görüşme için saç kaybının geçmişini ve sorularınızı not edin.";
    summary.hidden = false;
  });
}

for (const area of document.querySelectorAll("[data-stages]")) {
  const steps = [...area.querySelectorAll("[data-stage]")];
  const panels = [...area.querySelectorAll("[data-stage-panel]")];
  function showStep(index) {
    steps.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  }
  steps.forEach((button, i) => {
    button.addEventListener("click", () => showStep(i));
    button.addEventListener("keydown", event => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const step = (i + (event.key === "ArrowRight" ? 1 : -1) + steps.length) % steps.length;
      showStep(step);
      steps[step].focus();
    });
  });
}

const portrait = document.querySelector("[data-zones]");
if (portrait) {
  const info = {
    "alın": ["Ön saç çizgisi", "Yüz oranı, mevcut saç ve gelecekteki ihtiyaçlar birlikte değerlendirilir."],
    "şakak": ["Şakak geçişi", "Şakaklardaki saçın yönü ve yoğunluğu kişiye göre değişir. İki taraf ayrı ayrı incelenir."],
    "donör": ["Donör alan", "Ense ve yan bölgelerdeki mevcut saç, donör kapasitesi ve koruma planı açısından değerlendirilir."],
  };
  const choices = [...portrait.querySelectorAll("[data-zone]")];
  for (const button of choices) {
    button.addEventListener("click", () => {
      const key = button.dataset.zone;
      choices.forEach(choice => choice.setAttribute("aria-pressed", String(choice.dataset.zone === key)));
      const [title, copy] = info[key];
      portrait.querySelector("[data-zone-title]").textContent = title;
      portrait.querySelector("[data-zone-copy]").textContent = copy;
    });
  }
}

const lineLab = document.querySelector(".e5-lab");
if (lineLab) {
  const controls = [...lineLab.querySelectorAll("[data-mark]")];
  const label = lineLab.querySelector("[data-mark-label]");
  const captions = {
    front: "Ön çizgide yükseklik ve alın oranı birlikte düşünülür.",
    temple: "Şakak geçişinde çıkış yönü ve mevcut saçların yerleşimi değerlendirilir.",
  };
  for (const button of controls) {
    button.addEventListener("click", () => {
      const mark = button.dataset.mark;
      const active = button.getAttribute("aria-pressed") !== "true";
      controls.forEach(control => control.setAttribute("aria-pressed", String(active && control === button)));
      lineLab.classList.toggle("show-front", active && mark === "front");
      lineLab.classList.toggle("show-temple", active && mark === "temple");
      label.textContent = active ? captions[mark] : "İşaretler eğitsel gösterimdir.";
    });
  }
}

const photoTriggers = [...document.querySelectorAll("[data-photo-title]")];
if (photoTriggers.length) {
  const dialog = document.createElement("dialog");
  dialog.className = "s5-photo-dialog";
  dialog.setAttribute("aria-labelledby", "s5-photo-heading");
  const form = document.createElement("form");
  form.method = "dialog";
  const close = document.createElement("button");
  close.textContent = "Görseli kapat";
  form.append(close);
  const image = document.createElement("img");
  const firstPhoto = photoTriggers[0].querySelector("img");
  image.src = firstPhoto.currentSrc || firstPhoto.src;
  image.alt = firstPhoto.alt;
  image.loading = "lazy";
  const body = document.createElement("section");
  const heading = document.createElement("h2");
  heading.id = "s5-photo-heading";
  const text = document.createElement("p");
  body.append(heading, text);
  dialog.append(form, image, body);
  document.body.append(dialog);
  for (const trigger of photoTriggers) {
    trigger.addEventListener("click", () => {
      const original = trigger.querySelector("img");
      image.src = original.currentSrc || original.src;
      image.alt = original.alt;
      heading.textContent = trigger.dataset.photoTitle;
      text.textContent = trigger.dataset.photoCopy;
      dialog.showModal();
      close.focus();
    });
  }
}
