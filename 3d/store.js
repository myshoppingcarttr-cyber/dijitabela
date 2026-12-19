import {products,quote,standDesigns,standColors,standPacks,standSku} from "./catalog.mjs";

const storageKey = "moraca-shop-basket-v1";
const money = new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
const display = cents => money.format(cents / 100);
const byId = id => document.getElementById(id);
let basket = {};
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || "{}");
  basket = Object.fromEntries(quote(stored || {}).items.map(item => [item.sku,item.qty]));
} catch {
  basket = {};
}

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
function renderProducts() {
  for (const product of products) {
    const article = element("article",null,"card");
    const img = element("img");
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    const body = element("div",null,"card-body");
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
    let update;
    if (product.id === "stand") {
      const design = addSelect("Tasarım",standDesigns);
      const color = addSelect("Renk",standColors);
      const pack = addSelect("Paket",standPacks);
      update = () => {
        currentSku = standSku(design.value,color.value,pack.value);
        img.src = standDesigns.find(item => item.id === design.value).image;
        img.alt = "QR + NFC standı: " + design.selectedOptions[0].textContent;
        price.textContent = display(quote({[currentSku]:1}).gross);
      };
    } else {
      const select = addSelect(product.id === "anahtarlik" ? "Renk" : "Paket",product.variants.map(item => ({ ...item,id:item.sku })));
      update = () => {
        const choice = product.variants.find(variant => variant.sku === select.value);
        currentSku = choice.sku;
        price.textContent = display(quote({[currentSku]:1}).gross);
        img.src = choice.image || product.image;
      };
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
    button.addEventListener("click",() => {
      if (!qty.reportValidity()) return;
      change(currentSku,qty.valueAsNumber || 1);
      byId("status").textContent = product.name + " sepete eklendi.";
    });
    body.append(element("h3",product.name),element("p",product.description),...fields,price,qtyLabel,button);
    article.append(img,body);
    byId("products").append(article);
  }
}
function renderBasket() {
  const summary = quote(basket);
  const lines = byId("lines");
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
  byId("count").textContent = summary.items.reduce((sum,item) => sum + item.qty,0);
  byId("net").textContent = display(summary.net);
  byId("vat").textContent = display(summary.vat);
  byId("total").textContent = display(summary.gross);
  const order = byId("order");
  order.hidden = !summary.items.length;
  if (!summary.items.length) {
    order.removeAttribute("href");
    return;
  }
  const details = summary.items.map(item => item.product.name + " · " + item.label + " × " + item.qty + " · " + display(item.gross));
  if (summary.gift) details.push("Hediye: 1 stand");
  const message = ["Merhaba, Moraca 3D sepetim için yazıyorum.",...details,"Ürünler toplamı: "+ display(summary.gross),"Kargo ücretini ve siparişimi teyit edebilir misiniz?"].join("\n");
  order.href = "https://wa.me/905019452184?text=" + encodeURIComponent(message);
}
renderProducts();
renderBasket();
