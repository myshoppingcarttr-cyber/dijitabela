export const standDesigns = [
  {id:"google", label:"Google Yorum", image:"media/stand.webp"},
  {id:"instagram", label:"Instagram", image:"media/stand-instagram.webp"},
  {id:"menu", label:"Kafe Menüsü", image:"media/stand-menu.webp"},
  {id:"randevu", label:"Randevu", image:"media/stand-randevu.webp"},
  {id:"otel", label:"Otel Misafir Rehberi", image:"media/stand-otel.webp"},
];
export const standColors = [
  {id:"siyah", label:"Siyah"},
  {id:"beyaz", label:"Beyaz"},
  {id:"mor", label:"Mor"},
  {id:"lacivert", label:"Lacivert"},
  {id:"turuncu", label:"Turuncu"},
];
export const standPacks = [
  {id:"1", label:"1 adet", gross:75000},
  {id:"10", label:"10 adet", gross:500000},
  {id:"20", label:"20 adet", gross:950000},
];

export function standSku(design, color, pack) {
  return "ST-" + [design, color, pack].join("-");
}

const wholesaleQuantities = [250, 500, 1000, 3000, 5000];
const volumePrices = unitPrices => wholesaleQuantities.map((quantity,index) => ({quantity, unitNet:100 * unitPrices[index]}));

export const businessPrices = {
  drop: [
    {name:"Çipsiz", prices:volumePrices([20,19,18,16,15])},
    {name:"NFC’li", prices:volumePrices([25,24,23,22,21])}
  ],
  phone: [{name:"NFC’li", prices:volumePrices([36,35,34,32,31])}]
};

function standardKey(id, sku, name, photo, description, label) {
  const image = "media/" + photo + ".webp";
  return {id,name,image,description,category:"keys", variants:[{sku,label,net:4000,vat:20,type:"key",image}]};
}

function customKey(id, name, photo, description, options = {}) {
  return {id,name,image:"media/" + photo + ".webp",description,category:"keys",variants:[],request:true,...options};
}

export const products = [
  { id:"anahtarlik", category:"keys", name:"Hareketli ahtapot anahtarlık", image:"media/mor.webp", description:"Eklemli kollar ve metal anahtarlık halkası.", variants:[
    {sku:"AHT-MOR", label:"Mor", net:4000, vat:20, type:"key", image:"media/mor.webp"},
    {sku:"AHT-MAVI", label:"Mavi", net:4000, vat:20, type:"key", image:"media/mavi.webp"}] },
  standardKey("border-collie","KEY-COLLIE","Border Collie anahtarlık","collie","Siyah-beyaz köpek figürü ve metal anahtar halkası.","Siyah / beyaz"),
  standardKey("hareketli-samoyed","KEY-SAMOYED","Hareketli Samoyed anahtarlık","samoyed","Beyaz köpek figürü, hareketli kuyruk ve metal anahtar halkası.","Beyaz"),
  customKey("dafidak","DAFİDAK anahtarlık","dafidak","Siyah ve turuncu ördek figürü.",{request:false, caption:"Üretim örneği · Satışa açık değil"}),
  standardKey("nazar-boncugu","KEY-NAZAR","Nazar boncuğu anahtarlık","nazar","Kabartma nazar deseni ve metal halka. Görsel tasarım örneğidir.","Mavi / beyaz"),
  standardKey("altigen","KEY-ALTIGEN","Altıgen anahtarlık","altigen","Kabartma kenarlı geometrik model. Görsel tasarım örneğidir.","Standart"),
  standardKey("antalya-silueti","KEY-ANTALYA","Antalya silueti anahtarlık","antalya","Dağ ve gün batımı çizgili yerel hatıra. Görsel tasarım örneğidir.","Standart"),
  customKey("isim-plakali","İsim plakalı anahtarlık","isim-plaka","Kabartma isimle hazırlanır. Görsel tasarım örneğidir.",{customText:"Yazılacak isim", standardPricing:true}),
  customKey("plaka-anahtarlik","Plaka anahtarlık","plaka","Araç plakası veya kısa yazı ile hazırlanır. Görsel tasarım örneğidir.",{customText:"Yazılacak plaka veya kısa metin", standardPricing:true}),
  customKey("nfc-damla","Logolu damla anahtarlık","nfc-damla","İşletme logosuyla üretilen damla model. Çipsiz veya telefonla bağlantı açan NFC’li seçenek.",{category:"business", customText:"İşletme adı", link:true, volume:businessPrices.drop, caption:"Fotoğraf, işletmeye özel üretim örneğidir."}),
  customKey("nfc-telefon-tutucu","NFC’li telefon tutucu anahtarlık","nfc-telefon","Telefon tutucu formunda, işletme bağlantısıyla kişiselleştirilebilen NFC’li tasarım.",{category:"business",customText:"İşletme adı",link:true,volume:businessPrices.phone,caption:"Tasarım önizlemesi. Üretim durumu sipariş öncesinde teyit edilir."}),
  customKey("nfc-isim","İsimli NFC anahtarlık","nfc-isim","Kabartma isim ve telefonla açılabilen bir bağlantı. Görsel tasarım örneğidir.",{category:"business",customText:"Yazılacak isim veya işletme adı",link:true}),
  customKey("kurumsal-qr","Kurumsal QR anahtarlık","kurumsal-qr","İşletme adı ve kamerayla okutulabilen QR koduyla hazırlanır.",{category:"business",customText:"İşletme adı",link:true}),
  customKey("qr-madalyon","Yuvarlak QR madalyon anahtarlık","qr-madalyon","Renkli çerçeve ve kuruma özel QR kodu. Görsel tasarım örneğidir.",{category:"business",customText:"İşletme adı",link:true}),
  { id:"cerceve", name:"Mıknatıslı fotoğraf çerçevesi", image:"media/cerceve.webp", description:"Dört mıknatıslı Instax Mini çerçeve. Paket renklerini siparişte belirtebilirsin.", variants:[
    {sku:"CR-1", label:"1 adet", net:3000, vat:20},
    {sku:"CR-3", label:"3 adet", net:8000, vat:20},
    {sku:"CR-5", label:"5 adet", net:14000, vat:20},
    {sku:"CR-10", label:"10 adet", net:26000, vat:20}] },
  { id:"stand", name:"İşletmeye özel QR + NFC standı", image:"media/stand.webp", description:"QR okutulduğunda veya telefon NFC’ye yaklaştığında işletmenizin bağlantısı açılır. Görseller tasarım örneğidir.", variants:
    standDesigns.flatMap(design => standColors.flatMap(color => standPacks.map(pack => ({
      sku:standSku(design.id,color.id,pack.id), label:[design.label,color.label,pack.label].join(" · "),
      gross:pack.gross, vat:20, image:design.image
    })))) }
];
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
