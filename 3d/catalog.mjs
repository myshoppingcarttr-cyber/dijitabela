const wholesaleQuantities = [250, 500, 1000, 3000, 5000];
const volumePrices = unitPrices => wholesaleQuantities.map((quantity,index) => ({quantity, unitNet:100 * unitPrices[index]}));

export const businessPrices = {
  drop: [
    {name:"Çipsiz", prices:volumePrices([20,19,18,16,15])},
    {name:"NFC’li", prices:volumePrices([25,24,23,22,21])}
  ]
};

function standardKey(id, sku, name, photo, description, label) {
  const image = "media/" + photo + ".webp";
  return {id,name,image,description,category:"keys", variants:[{sku,label,net:4000,vat:20,type:"key",image}]};
}

function customKey(id, name, photo, description, options = {}) {
  return {id,name,image:"media/" + photo + ".webp",description,category:"keys",variants:[],request:true,...options};
}

function caseSample(id, name, photos) {
  return {
    id, name, category:"cases", image:"media/" + photos[0][0] + ".webp",
    description:"Figürlü 3D baskı çakmak kılıfı.",
    photos:photos.slice(1).map(([file,label]) => ({url:"media/" + file + ".webp",label})),
    variants:[], caption:"Üretim örneği · Satışa açık değil"
  };
}

const RENDER_NOTE = "Görsel, ürünün 3D modelinden hazırlandı.";
function modelSample(id, name, description, options = {}) {
  return {
    id, name, category:"cases", image:"media/kullanim/" + id + ".webp", description, variants:[],
    caption:RENDER_NOTE + " Üretim örneği · Satışa açık değil", ...options
  };
}
function madeToOrder(id, name, description, options = {}) {
  return {
    id, name, image:"media/kullanim/" + id + ".webp", description, variants:[], request:true,
    caption:"Fiyat ve teslimat için WhatsApp’tan bilgi al.", ...options
  };
}

export const products = [
  { id:"anahtarlik", category:"keys", name:"Hareketli ahtapot anahtarlık", image:"media/mor.webp", description:"Eklemli kollar ve metal anahtarlık halkası.", variants:[
    {sku:"AHT-MOR", label:"Mor", net:4000, vat:20, type:"key", image:"media/mor.webp"},
    {sku:"AHT-MAVI", label:"Mavi", net:4000, vat:20, type:"key", image:"media/ahtapot-mavi-temiz.webp"}] },
  standardKey("border-collie","KEY-COLLIE","Border Collie anahtarlık","border-collie-temiz","Siyah-beyaz köpek figürü ve metal anahtar halkası.","Siyah / beyaz"),
  standardKey("hareketli-samoyed","KEY-SAMOYED","Hareketli Samoyed anahtarlık","samoyed-temiz","Beyaz köpek figürü, hareketli kuyruk ve metal anahtar halkası.","Beyaz"),
  standardKey("iskelet-anahtarlik","KEY-ISKELET","İskelet anahtarlık","iskelet-temiz","Beyaz iskelet figürü ve metal anahtar halkası.","Beyaz"),
  customKey("dafidak","DAFİDAK anahtarlık","dafidak","Siyah ve turuncu ördek figürü.",{request:false, caption:"Üretim örneği · Satışa açık değil"}),
  customKey("nfc-damla","Logolu damla anahtarlık","damla-temiz","İşletme logosuyla üretilen damla model. Çipsiz veya telefonla bağlantı açan NFC’li seçenek.",{category:"business", customText:"İşletme adı", link:true, volume:businessPrices.drop, caption:"Fotoğraf, işletmeye özel üretim örneğidir."}),
  { id:"cerceve", name:"Mıknatıslı fotoğraf çerçevesi", image:"media/cerceve.webp", description:"Dört mıknatıslı Instax Mini çerçeve. Paket renklerini siparişte belirtebilirsin.", variants:[
    {sku:"CR-1", label:"1 adet", net:3000, vat:20},
    {sku:"CR-3", label:"3 adet", net:8000, vat:20},
    {sku:"CR-5", label:"5 adet", net:14000, vat:20},
    {sku:"CR-10", label:"10 adet", net:26000, vat:20}] },
  { id:"asili-figur", name:"İplerle asılı dekoratif figür", image:"media/asili-figur.webp",
    description:"Beyaz el ve figür ile siyah masa standından oluşan 3D baskı dekor.",
    photos:[
      {url:"media/asili-figur-studyo.webp",label:"Ürünün önden görünümü"},
      {url:"media/asili-figur-detay.webp",label:"Ürün elde ve yakından"}
    ],
    variants:[], request:true, caption:"Fiyat ve teslimat için WhatsApp’tan bilgi al." },
  caseSample("koyun-kilif","Koyun figürlü çakmak kılıfı",[
    ["koyun-kilif-on","Önden görünüm"],["koyun-kilif-sol","Sol açı"],["koyun-kilif-sag","Sağ açı"]
  ]),
  caseSample("turuncu-kedi-kilif","Turuncu kedi figürlü çakmak kılıfı",[
    ["turuncu-kedi-kilif-sag","Sağ açı"],["turuncu-kedi-kilif-on","Önden görünüm"]
  ]),
  caseSample("siyah-kedi-kilif","Siyah kedi figürlü çakmak kılıfı",[
    ["siyah-kedi-kilif-on","Önden görünüm"],["siyah-kedi-kilif-sol","Sol açı"],["siyah-kedi-kilif-sag","Sağ açı"]
  ]),
  modelSample("bornozlu-kedi-kilif","Bornozlu kedi figürlü çakmak kılıfı","Pembe bornozlu, gözlüklü gri kedi.",{photos:[{url:"media/bornozlu-kedi-foto.webp",label:"Baskıdan yeni çıkan ürünler"}]}),
  modelSample("sari-ayi-kilif","Sarı ayı figürlü çakmak kılıfı","Kırmızı kıyafetli sarı ayı.",{photos:[{url:"media/sari-ayi-foto.webp",label:"Baskıdan çıkan tabla"}]}),
  modelSample("fiyonklu-kedi-kilif","Fiyonklu kedi figürlü çakmak kılıfı","Pembe fiyonklu beyaz kedi."),
  modelSample("sari-figur-kilif","Kırmızı yanaklı sarı figürlü çakmak kılıfı","Siyah kulak uçlu sarı figür."),
  modelSample("gri-kedi-kilif","Gri kedi figürlü çakmak kılıfı","Sarı gözlü gri kedi."),
  modelSample("mavi-kedi-kilif","Mavi kedi figürlü çakmak kılıfı","Kazaklı mavi kedi."),
  modelSample("ordek-kilif","Ördek figürlü çakmak kılıfı","Turuncu gagalı siyah ördek."),
  modelSample("ejderha-kilif","Ejderha kabartmalı çakmak kılıfı","Gövdesine ejderha sarılı beyaz kılıf."),
  madeToOrder("harf","Balon harf","Yazını seç, mıknatıs yuvalı balon harfleri senin için basalım.",{customText:"Yazılacak harfler",caption:RENDER_NOTE + " Fiyat için WhatsApp’tan yaz."}),
  modelSample("arac-rozeti","Araç rozeti numunesi","82 mm çapında siyah beyaz baskı.",{category:undefined}),
  madeToOrder("dukkan-stand","Dükkân cepheli QR ve NFC standı","Senin dükkânının tentesi, renkleri ve logosuyla. Müşterin kodu okutur ya da telefonunu yaklaştırır.",{
    category:"business", image:"media/dukkan-stand-foto.webp", customText:"İşletme adı", link:true,
    photos:[{url:"media/kullanim/dukkan-stand.webp",label:"Fırın tezgâhında canlandırma"}],
    caption:"Fotoğraf, işletmeye özel üretim örneğidir; kare kod bilerek bozuldu. Fiyat için WhatsApp’tan yaz."}),
  madeToOrder("marka-stand","Markana özel QR ve NFC standı","Sektörüne göre çizilen form: örnekte masaj salonu için omurga kenarlı stand.",{
    category:"business", image:"media/marka-stand-foto.webp", customText:"İşletme adı", link:true,
    photos:[{url:"media/kullanim/marka-stand.webp",label:"Resepsiyonda canlandırma"}],
    caption:"Fotoğraf, işletmeye özel üretim örneğidir; kare kod bilerek bozuldu. Fiyat için WhatsApp’tan yaz."}),
  madeToOrder("instagram-stand","Instagram QR ve NFC standı","Masada duran stand, müşterini doğrudan Instagram hesabına götürür.",{
    category:"business", customText:"İşletme adı", link:true, caption:RENDER_NOTE + " Fiyat için WhatsApp’tan yaz."})
];

// 3D inceleme: kendi tasarımlarımız serbestçe döner (glb), diğerleri 24 açıdan çizilmiş görünümdür (spin).
const models = {
  "anahtarlik":{spin:"ahtapot"}, "border-collie":{spin:"collie"}, "hareketli-samoyed":{spin:"samoyed"}, "iskelet-anahtarlik":{spin:"iskelet"},
  "dafidak":{spin:"dafidak"}, "asili-figur":{spin:"asili"}, "koyun-kilif":{spin:"koyun"}, "turuncu-kedi-kilif":{spin:"garfield"}, "siyah-kedi-kilif":{spin:"sylvester"},
  "bornozlu-kedi-kilif":{spin:"kedi-banyo"}, "sari-ayi-kilif":{spin:"ayi-bal"}, "fiyonklu-kedi-kilif":{spin:"hello-kitty"}, "sari-figur-kilif":{spin:"pikachu"},
  "gri-kedi-kilif":{spin:"tom"}, "mavi-kedi-kilif":{spin:"gumball"}, "ordek-kilif":{spin:"daffy-kilif"}, "ejderha-kilif":{spin:"ejder-bic"}, "arac-rozeti":{spin:"bmw"},
  "cerceve":{glb:"media/cerceve-3d.glb",orbit:"28deg 53deg auto"},
  "nfc-damla":{glb:"media/3d/damla.glb",orbit:"18deg 82deg auto"}, "harf":{glb:"media/3d/harfler.glb"},
  "dukkan-stand":{glb:"media/3d/hanzade.glb"}, "marka-stand":{glb:"media/3d/bbvita-stand.glb"}, "instagram-stand":{glb:"media/3d/instagram-stand.glb"}
};
// Var olan ürünlerin kullanım görselleri
const usage = ["anahtarlik","border-collie","hareketli-samoyed","iskelet-anahtarlik","dafidak","nfc-damla","cerceve","asili-figur","koyun-kilif","turuncu-kedi-kilif","siyah-kedi-kilif"];
for (const product of products) {
  const model = models[product.id];
  if (model) product.model = model.spin ? {spin:"media/3d/" + model.spin + ".webp"} : model;
  if (usage.includes(product.id)) product.photos = [...(product.photos || []),{url:"media/kullanim/" + product.id + ".webp",label:"Kullanım ortamında canlandırma"}];
}
const variants = Object.fromEntries(products.flatMap(product => product.variants.map(variant => [variant.sku, { ...variant, product }])));
export const quote = (basket) => {
  const selected = Object.entries(basket).flatMap(([sku, qty]) => variants[sku] && Number.isSafeInteger(qty) && qty > 0 && qty <= 100000 ? [{ ...variants[sku], qty }] : []);
  const keyQuantity = selected.filter(item => item.type === "key").reduce((total, item) => total + item.qty, 0);
  const items = selected.map(item => {
    const unitNet = item.type === "key" && keyQuantity >= 20 ? 2000 : item.net;
    const gross = item.gross === undefined ? Math.round(unitNet * item.qty * (100 + item.vat) / 100) : item.gross * item.qty;
    const net = item.gross === undefined ? unitNet * item.qty : Math.round(gross * 100 / (100 + item.vat));
    return { ...item, net, vatAmount:gross - net, gross };
  });
  const total = items.reduce((acc, item) => ({ net:acc.net+item.net, vat:acc.vat+item.vatAmount, gross:acc.gross+item.gross }), {net:0, vat:0, gross:0});
  return { items, ...total, gift:keyQuantity >= 100, keyQuantity };
};
