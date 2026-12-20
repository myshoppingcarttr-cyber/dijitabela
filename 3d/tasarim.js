import {products, quote} from "./catalog.mjs?v=dort-tasarim-1";

const formats = {
  raf: {
    name:"Renkli Raf", h1:"Anahtarına renk kat.", copy:"Hareketli figürler, renk seçenekleri ve küçük hediyeler.",
    feature:"anahtarlik", image:"media/ahtapot-mavi-temiz.webp", alt:"Mavi ahtapot anahtarlık",
    groups:["keys","workshop","business"], layout:"tiles",
  },
  dergi: {
    name:"Atölye Dergisi", h1:"Atölyeden evine.", copy:"Masanda, anahtarında ve en sevdiğin fotoğrafında Moraca 3D.",
    feature:"asili-figur", image:"media/asili-figur-studyo.webp", alt:"İplerle asılı dekoratif figür",
    groups:["workshop","keys","business"], layout:"editorial",
  },
  galeri: {
    name:"Işık Galerisi", h1:"Baskıyı yakından gör.", copy:"Mıknatıslı çerçeveleri, figürleri ve 3D baskının ayrıntılarını keşfet.",
    feature:"cerceve", image:"media/cerceve.webp", alt:"Masada kırmızı ve turuncu mıknatıslı çerçeveler",
    groups:["workshop","keys","business"], layout:"gallery",
  },
  modul: {
    name:"Modüler Mağaza", h1:"Ne arıyorsun?", copy:"Anahtarlık, çerçeve veya işletmene özel model.",
    feature:"border-collie", image:"media/border-collie-temiz.webp", alt:"Siyah-beyaz Border Collie anahtarlık",
    groups:["keys","business","workshop"], layout:"directory",
  },
};
const groupNames = {keys:"Anahtarlıklar",workshop:"Atölye ürünleri",business:"İşletmelere özel"};
const current = new URL(location.href).searchParams.get("tasarim");
const design = Object.hasOwn(formats,current) ? current : "raf";
const format = formats[design];

document.documentElement.dataset.design = design;
const chosen = document.querySelector('[data-pick="' + design + '"]');
chosen.setAttribute("aria-current","page");

function byGroup(group) {
  if (group === "workshop") return products.filter(product => !product.category || product.category === "cases");
  return products.filter(product => product.category === group);
}

function imageMarkup(src, label, lazy = true) {
  return '<img src="' + src + '" alt="' + label + '"' + (lazy ? ' loading="lazy"' : ' fetchpriority="high"') + '>';
}

function linkOf(product) {
  return product.category === "keys" ? "anahtarliklar.html#" + product.id : "./#" + product.id;
}

const currency = new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY"});
function productMarkup(product) {
  const price = product.variants[0] ? currency.format(quote({[product.variants[0].sku]:1}).gross / 100) : (product.request ? "Sipariş bilgisi" : "Üretim örneği");
  return '<article class="demo-card"><a href="' + linkOf(product) + '"><div class="media">' +
    imageMarkup(product.image,product.name) + '</div><div class="card-info"><h3>' + product.name + '</h3><p>' + price +
    '</p><span aria-hidden="true">↗</span></div></a></article>';
}

function collectionMarkup(group) {
  const entries = byGroup(group);
  return '<section class="demo-collection" id="' + group + '" aria-labelledby="title-' + group +
    '"><h2 id="title-' + group + '">' + groupNames[group] + '</h2><div class="demo-products">' +
    entries.map(productMarkup).join("") + '</div></section>';
}

const groupLinks = format.groups.map(group => '<a href="#' + group + '">' + groupNames[group] + '</a>').join("");
const directory = format.groups.map(group => {
  const item = byGroup(group)[0];
  return '<a class="directory-card" href="#' + group + '">' + imageMarkup(item.image,item.name) +
    '<span>' + groupNames[group] + '</span><b aria-hidden="true">↗</b></a>';
}).join("");
const feature = products.find(product => product.id === format.feature);
const cover = '<a class="demo-cover" href="' + linkOf(feature) + '">' + imageMarkup(format.image,format.alt,false) + '</a>';
const text = '<div class="demo-copy"><h1>' + format.h1 + '</h1><p>' + format.copy +
  '</p><a class="demo-button" href="#' + format.groups[0] + '">Koleksiyonu aç <span aria-hidden="true">↘</span></a></div>';
const alternate = '<a class="demo-alt" href="anahtarliklar.html#iskelet-anahtarlik">' +
  imageMarkup("media/iskelet-temiz.webp","Beyaz iskelet anahtarlık",false) + '</a>';
const hero = {
  tiles:text+cover+alternate,
  editorial:cover+text,
  gallery:cover+text,
  directory:text+'<div class="directory">' + directory + '</div>',
}[format.layout];
document.querySelector("#preview").innerHTML =
  '<header class="demo-nav"><a class="wordmark" href="./">Moraca<span>3D</span></a><nav aria-label="Koleksiyonlar">' +
  groupLinks + '</nav><a class="demo-cart" href="./#sepet">Sepet ↗</a></header><main><section class="demo-hero">' +
  hero + '</section><div class="catalog">' + format.groups.map(collectionMarkup).join("") +
  '</div></main><footer class="demo-footer"><a class="wordmark" href="./">Moraca<span>3D</span></a>' +
  '<a href="anahtarliklar.html">Mağazayı aç ↗</a></footer>';
