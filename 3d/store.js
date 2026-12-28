import {products,quote} from "./catalog.mjs?v=uc-boyut-1";

const storageKey = "moraca-shop-basket-v1";
const money = new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
const display = cents => money.format(cents / 100);
const byId = id => document.getElementById(id);
function loadBasket() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
    return Object.fromEntries(quote(stored || {}).items.map(item => [item.sku,item.qty]));
  } catch {
    return {};
  }
}
let basket = loadBasket();

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function change(sku, increment) {
  const qty = Math.max(0,Math.min(100000,(basket[sku] || 0) + increment));
  if (qty) basket[sku] = qty;
  else delete basket[sku];
  try { localStorage.setItem(storageKey, JSON.stringify(basket)); } catch {}
  renderBasket();
}
function whatsApp(lines) {
  return "https://wa.me/905019452184?text=" + encodeURIComponent(lines.join("\n"));
}

function addProductRequest(body, product) {
  const details = element("details",null,"order-details");
  details.append(element("summary","Sipariş bilgileri"));
  const form = element("form");
  let selection;
  let table;
  const quantity = element("input");
  if (product.volume) {
    selection = element("select");
    for (const group of product.volume) {
      const choices = element("optgroup");
      choices.label = group.name;
      for (const price of group.prices) {
        const option = element("option",group.name + " · " + price.quantity.toLocaleString("tr-TR") + " adet");
        option.value = JSON.stringify({ ...price, version:group.name });
        choices.append(option);
      }
      selection.append(choices);
    }
    const packageLabel = element("label","Paket");
    packageLabel.append(selection);
    form.append(packageLabel,table = element("p",null,"tier-total"));
    function updatePrice() {
      const price = JSON.parse(selection.value);
      table.textContent = display(price.unitNet * 1.2) + " / adet · " + display(price.quantity * price.unitNet * 1.2) + " toplam";
    }
    selection.addEventListener("change",updatePrice);
    updatePrice();

    const prices = element("details",null,"order-details");
    prices.append(element("summary","Tüm paket fiyatlarını gör"));
    for (const group of product.volume) {
      const list = element("dl",null,"tier-table");
      list.append(element("dt",group.name),element("dd","Adet / paket · KDV dahil"));
      for (const price of group.prices) {
        list.append(element("dt",price.quantity.toLocaleString("tr-TR") + " adet"),
                    element("dd",display(price.unitNet * 1.2) + " / " + display(price.quantity * price.unitNet * 1.2)));
      }
      prices.append(list);
    }
    body.append(prices);
  } else {
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = "100000";
    quantity.required = true;
    quantity.value = "1";
    const qtyLabel = element("label","Adet");
    qtyLabel.append(quantity);
    form.append(qtyLabel);
  }

  const customText = element("input");
  if (product.customText) {
    customText.required = true;
    customText.maxLength = 75;
    const customLabel = element("label",product.customText);
    customLabel.append(customText);
    form.append(customLabel);
  }
  const link = element("input");
  if (product.link) {
    link.type = "url";
    link.placeholder = "https://";
    const linkLabel = element("label","Açılacak bağlantı (varsa)");
    linkLabel.append(link);
    form.append(linkLabel);
  }
  const button = element("button","Sipariş için yaz");
  button.type = "submit";
  form.append(button);
  form.addEventListener("submit",event => {
    event.preventDefault();
    const lines = ["Merhaba, Moraca 3D üzerinden " + product.name + " için yazıyorum."];
    if (selection) {
      const price = JSON.parse(selection.value);
      lines.push(price.version + " · " + price.quantity.toLocaleString("tr-TR") + " adet");
      lines.push("Ürün toplamı: " + display(price.quantity * price.unitNet * 1.2));
      lines.push("100 adet üzeri anahtarlık sipariş hediyesi: 1 stand.");
    } else {
      lines.push("Adet: " + quantity.value);
      if (product.standardPricing) {
        const count = quantity.valueAsNumber;
        lines.push("Ürün toplamı: " + display(count * (count >= 20 ? 2400 : 4800)));
        if (count >= 100) lines.push("100 adet ve üzeri anahtarlık sipariş hediyesi: 1 stand.");
      }
    }
    if (product.customText) lines.push(product.customText + ": " + customText.value.trim());
    if (link.value) lines.push("Bağlantı: " + link.value);
    lines.push("Tasarım, üretim süresi ve kargo bilgisini teyit edebilir misiniz?");
    window.location.assign(whatsApp(lines));
  });
  details.append(form);
  body.append(details);
}

function addGallery(body, product) {
  if (!product.photos) return;
  const gallery = element("div",null,"product-gallery");
  for (const photo of product.photos) {
    const link = element("a");
    const thumbnail = element("img");
    link.href = photo.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.title = photo.label;
    thumbnail.src = photo.url;
    thumbnail.alt = photo.label;
    thumbnail.loading = "lazy";
    link.append(thumbnail);
    gallery.append(link);
  }
  body.append(gallery);
}
function addModelButton(body, product) {
  if (!product.model) return;
  const button = element("button","3D’de incele","button-light");
  button.type = "button";
  button.dataset.openModel = product.id;
  button.setAttribute("aria-label",product.name + ", 3D’de incele");
  button.hidden = true;
  body.append(button);
}

function renderProducts() {
  const categoryGrid = byId("keychain-products");
  const destinations = {keys:"anahtarliklar",business:"business-products",cases:"case-products"};
  for (const product of products) {
    if (categoryGrid && !["keys","business"].includes(product.category)) continue;
    const destination = categoryGrid || byId(destinations[product.category] || "products");
    const article = element("article",null,"card");
    article.dataset.group = product.category === "business" ? "business" : product.variants.length ? "sale" : "sample";
    article.dataset.search = [product.name,...product.variants.map(variant => variant.label)].join(" ").toLocaleLowerCase("tr-TR");
    article.id = product.id;
    const img = element("img");
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    const body = element("div",null,"card-body");
    if (!product.variants.length) {
      body.append(element("h3",product.name),element("p",product.description));
      addGallery(body,product);
      addModelButton(body,product);
      if (product.caption) body.append(element("p",product.caption,"product-note"));
      if (product.standardPricing) body.append(element("strong",display(4800) + " / adet"));
      if (product.volume) {
        const group = product.volume[0];
        const lowest = group.prices.at(-1);
        body.append(element("strong",display(lowest.unitNet * 1.2) + " / adet · " + lowest.quantity.toLocaleString("tr-TR") + " adet, " + group.name));
      }
      if (product.request) addProductRequest(body,product);
      article.append(img,body);
      destination.append(article);
      continue;
    }
    const price = element("strong");
    const fields = [];
    let currentSku;
    function addSelect(heading, choices) {
      const label = element("label",heading);
      const control = element("select");
      for (const choice of choices) {
        const option = element("option",choice.label);
        option.value = choice.id;
        control.append(option);
      }
      label.append(control);
      fields.push(label);
      control.addEventListener("change",() => update());
      return control;
    }
    const select = product.variants.length > 1 ? addSelect(product.category === "keys" ? "Renk" : "Paket",product.variants.map(item => ({ ...item,id:item.sku }))) : null;
    function update() {
      const choice = select ? product.variants.find(variant => variant.sku === select.value) : product.variants[0];
      currentSku = choice.sku;
      price.textContent = display(quote({[currentSku]:1}).gross);
      img.src = choice.image || product.image;
    }
    update();
    const qtyLabel = element("label","Sepete eklenecek adet");
    const qty = element("input");
    qty.type = "number";
    qty.min = "1";
    qty.max = "100000";
    qty.step = "1";
    qty.value = "1";
    qty.inputMode = "numeric";
    qtyLabel.append(qty);
    const button = element("button","Sepete ekle");
    const announcement = element("p",null,"card-feedback");
    announcement.setAttribute("role","status");
    button.addEventListener("click",() => {
      if (!qty.reportValidity()) return;
      change(currentSku,qty.valueAsNumber || 1);
      const message = product.name + " sepete eklendi.";
      byId("status").textContent = message;
      if (categoryGrid) {
        announcement.textContent = message;
        byId("cart-after-add").hidden = false;
      }
    });
    body.append(element("h3",product.name),element("p",product.description));
    addGallery(body,product);
    addModelButton(body,product);
    body.append(...fields,price,qtyLabel,button);
    if (categoryGrid) body.append(announcement);
    article.append(img,body);
    destination.append(article);
  }
}
function renderBasket() {
  const summary = quote(basket);
  byId("count").textContent = summary.items.reduce((sum,item) => sum + item.qty,0);
  const lines = byId("lines");
  if (!lines) return;
  lines.replaceChildren();
  if (!summary.items.length) lines.append(element("p","Sepetin boş."));
  for (const item of summary.items) {
    const line = element("div",null,"line");
    const title = element("div");
    title.append(element("strong",item.product.name),element("span",item.label + " · " + display(item.gross)));
    const controls = element("div",null,"controls");
    for (const [symbol,delta,label] of [["−",-1,"Azalt"],["+",1,"Artır"]]) {
      const button = element("button",symbol);
      button.setAttribute("aria-label",item.product.name + " " + item.label + " " + label);
      button.addEventListener("click",() => change(item.sku,delta));
      if (delta < 0) controls.append(button,element("span",String(item.qty)));
      else controls.append(button);
    }
    line.append(title,controls);
    lines.append(line);
  }
  if (summary.gift) lines.append(element("p","Hediye · 1 adet stand"));
  byId("net").textContent = display(summary.net);
  byId("vat").textContent = display(summary.vat);
  const order = byId("order");
  const checkout = byId("checkout");
  const pieces = summary.items.reduce((count,item) => count + item.qty * (item.sku.startsWith("CR-") ? Number(item.sku.slice(3)) : 1), 0);
  const smallPackage = pieces <= 10;
  byId("shipping").textContent = summary.items.length ? (smallPackage ? display(19900) : "Teyit bekliyor") : "—";
  byId("total-label").textContent = summary.items.length && !smallPackage ? "Ürünler toplamı" : "Ödenecek toplam";
  byId("total").textContent = display(summary.gross + (summary.items.length && smallPackage ? 19900 : 0));
  checkout.hidden = !summary.items.length;
  order.hidden = !summary.items.length;
  if (!summary.items.length) {
    order.removeAttribute("href");
    checkout.removeAttribute("href");
    return;
  }
  const query = new URLSearchParams({basket: summary.items.map(item => item.sku + ":" + item.qty).join(",")});
  checkout.href = "https://dijitabela-sunucu.tailc24b89.ts.net/moraca-siparis/sepet/?" + query;
  const details = summary.items.map(item => item.product.name + " · " + item.label + " × " + item.qty + " · " + display(item.gross));
  if (summary.gift) details.push("Hediye: 1 stand");
  order.href = whatsApp(["Merhaba, Moraca 3D sepetim için yazıyorum.",...details,"Ürünler toplamı: "+ display(summary.gross),"Kargo ücretini ve siparişimi teyit edebilir misiniz?"]);
}
renderProducts();
renderBasket();

function refreshBasket() {
  basket = loadBasket();
  renderBasket();
}
window.addEventListener("pageshow",event => {
  if (event.persisted) refreshBasket();
});
window.addEventListener("storage",event => {
  if (event.key === storageKey || event.key === null) refreshBasket();
});

const collectionSearch = byId("collection-search");
if (collectionSearch) {
  const filter = byId("collection-filter");
  const cards = [...byId("keychain-products").children];
  function filterCollection() {
    const term = collectionSearch.value.trim().toLocaleLowerCase("tr-TR");
    let visible = 0;
    for (const card of cards) {
      const matches = (filter.value === "all" || card.dataset.group === filter.value) && card.dataset.search.includes(term);
      card.hidden = !matches;
      if (matches) visible++;
    }
    byId("result-count").textContent = visible + " model";
    byId("collection-empty").hidden = visible !== 0;
  }
  collectionSearch.addEventListener("input",filterCollection);
  filter.addEventListener("change",filterCollection);
  filterCollection();
}

const dialog = byId("model-dialog");
const modelStage = byId("model-stage");
const modelStatus = byId("model-status");
const spinButton = byId("model-spin");
const zoomButton = byId("model-zoom");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let current;
let opener;

function stageImage(product) {
  const image = element("img");
  image.src = product.image;
  image.alt = product.name;
  return image;
}
function showSpinState(enabled) {
  spinButton.textContent = enabled ? "Durdur" : "Döndür";
}

// 24 açıdan çizilmiş görünüm: tek resimde 6 × 4 kare
function openSpin(product) {
  const frames = 24, columns = 6, rows = 4;
  const view = element("div",null,"spin-view");
  const picture = element("div",null,"spin-picture");
  let position = 0, timer, drag, alive = true;
  view.tabIndex = 0;
  view.setAttribute("role","slider");
  view.setAttribute("aria-label",product.name + ", dönüş açısı");
  view.setAttribute("aria-valuemin","0");
  view.setAttribute("aria-valuemax","345");
  view.append(picture);
  function show(value) {
    position = (value % frames + frames) % frames;
    const frame = Math.floor(position) % frames;
    picture.style.backgroundPosition = (frame % columns) * 100 / (columns - 1) + "% " + Math.floor(frame / columns) * 100 / (rows - 1) + "%";
    view.setAttribute("aria-valuenow",String(frame * 15));
    view.setAttribute("aria-valuetext",frame * 15 + " derece");
  }
  function rotate(enabled) {
    clearInterval(timer);
    timer = enabled ? setInterval(() => show(position + 1),190) : undefined;
    showSpinState(enabled);
  }
  view.addEventListener("pointerdown",event => {
    drag = {x:event.clientX,from:position};
    view.setPointerCapture(event.pointerId);
    rotate(false);
  });
  view.addEventListener("pointermove",event => {
    if (drag) show(drag.from - (event.clientX - drag.x) / view.clientWidth * frames);
  });
  for (const name of ["pointerup","pointercancel"]) view.addEventListener(name,() => { drag = undefined; });
  view.addEventListener("keydown",event => {
    const step = {ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[event.key];
    if (!step) return;
    event.preventDefault();
    rotate(false);
    show(position + step);
  });
  const sheet = new Image();
  sheet.onload = () => {
    if (!alive) return;
    picture.style.backgroundImage = 'url("' + sheet.src + '")';
    show(0);
    modelStage.replaceChildren(view);
    modelStatus.textContent = "Sağa sola sürükleyerek çevir.";
    spinButton.hidden = zoomButton.hidden = false;
    if (!reduceMotion.matches) rotate(true);
  };
  sheet.onerror = () => { if (alive) modelStatus.textContent = "3D görünüm açılamadı."; };
  sheet.src = product.model.spin;
  return {
    toggle:() => rotate(!timer),
    zoom:enabled => view.classList.toggle("is-zoomed",enabled),
    close() { alive = false; clearInterval(timer); }
  };
}

function openGlb(product) {
  let viewer, alive = true;
  const rotate = enabled => { viewer?.toggleAttribute("auto-rotate",enabled); showSpinState(enabled); };
  const fail = () => { if (alive) { viewer?.remove(); modelStatus.textContent = "Bu cihazda 3D görünüm açılamadı."; } };
  (async () => {
    try {
      await import("./vendor/model-viewer-4.4.0.min.js");
      await customElements.whenDefined("model-viewer");
      if (!alive) return;
      viewer = document.createElement("model-viewer");
      for (const [name,value] of Object.entries({
        alt:product.name + ", üç boyutlu model", "camera-controls":"", "camera-orbit":product.model.orbit || "20deg 76deg auto", exposure:"1.12",
        "shadow-intensity":"1.1", "interaction-prompt":"none", "auto-rotate-delay":"0", "rotation-per-second":"27deg", "touch-action":"pan-y"
      })) viewer.setAttribute(name,value);
      viewer.addEventListener("load",() => {
        if (!alive) return;
        viewer.dataset.ready = "";
        modelStage.firstElementChild.hidden = true;
        modelStatus.textContent = "Her yöne çevir, iki parmakla ya da fare tekeriyle yaklaş.";
        spinButton.hidden = false;
        rotate(!reduceMotion.matches);
      },{once:true});
      viewer.addEventListener("error",fail,{once:true});
      modelStage.append(viewer);
      viewer.src = "./" + product.model.glb;
    } catch { fail(); }
  })();
  return {toggle:() => rotate(!viewer?.hasAttribute("auto-rotate")), zoom() {}, close() { alive = false; }};
}

function openModel(product) {
  byId("model-title").textContent = product.name;
  modelStage.replaceChildren(stageImage(product));
  modelStatus.textContent = "3D görünüm yükleniyor.";
  spinButton.hidden = zoomButton.hidden = true;
  zoomButton.setAttribute("aria-pressed","false");
  zoomButton.textContent = "Yakınlaştır";
  dialog.showModal();
  current = product.model.spin ? openSpin(product) : openGlb(product);
}

if (typeof dialog?.showModal === "function") {
  for (const button of document.querySelectorAll("[data-open-model]")) {
    const product = products.find(item => item.id === button.dataset.openModel);
    if (!product?.model) continue;
    button.hidden = false;
    button.addEventListener("click",() => { opener = button; openModel(product); });
  }
  spinButton.addEventListener("click",() => current?.toggle());
  zoomButton.addEventListener("click",() => {
    const enabled = zoomButton.getAttribute("aria-pressed") !== "true";
    zoomButton.setAttribute("aria-pressed",String(enabled));
    zoomButton.textContent = enabled ? "Uzaklaştır" : "Yakınlaştır";
    current?.zoom(enabled);
  });
  dialog.addEventListener("close",() => {
    current?.close();
    current = undefined;
    modelStage.replaceChildren();
    opener?.focus();
  });
}
