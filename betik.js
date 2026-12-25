const aramaKutusu = document.querySelector("#arama");
const haftaDugmeleri = document.querySelectorAll(".haftalar button");
const temaDugmesi = document.querySelector("#tema");
const durum = document.querySelector("#durum");
const kapsayici = document.querySelector("#kartlar");

let kavramlar = [];
let seciliHafta = "tumu";

// 1. Veriyi çekme
async function kavramlariYukle() {
  try {
    const yanit = await fetch("kavramlar.json");
    if (!yanit.ok) {
      throw new Error("Sunucu hatası: " + yanit.status);
    }
    kavramlar = await yanit.json();
    listeyiGuncelle();
  } catch (hata) {
    console.error(hata);
    durum.textContent = "Kavramlar yüklenemedi. Lütfen sayfayı yenileyip tekrar deneyin.";
  }
}

// 2. Kartları üretme
function elemanOlustur(etiket, sinif, metin) {
  const eleman = document.createElement(etiket);
  eleman.className = sinif;
  eleman.textContent = metin;
  return eleman;
}

function kartOlustur(kavram) {
  const kart = document.createElement("article");
  kart.className = "kart";

  const baslik = document.createElement("h2");
  baslik.textContent = kavram.terim;
  baslik.append(elemanOlustur("span", "ingilizce", kavram.ingilizce));

  kart.append(
    baslik,
    elemanOlustur("p", "etiket", "Hafta " + kavram.hafta),
    elemanOlustur("p", "tanim", kavram.tanim),
    elemanOlustur("p", "ornek", "Örnek: " + kavram.ornek)
  );
  return kart;
}

function kartlariCiz(liste) {
  kapsayici.textContent = "";
  for (const kavram of liste) {
    kapsayici.append(kartOlustur(kavram));
  }

  if (liste.length === 0) {
    durum.textContent = "Aramanıza uygun kavram yok.";
  } else {
    durum.textContent = liste.length + " kavram gösteriliyor";
  }
}

// 3. Arama ve hafta süzgeci
// Türkçede "API" küçültülünce "apı" olur. "api" yazınca da bulunsun diye
// iki tarafta da ı harfini i yapıyoruz.
function sadelestir(metin) {
  return metin.toLocaleLowerCase("tr").replaceAll("ı", "i");
}

function listeyiGuncelle() {
  const aranan = sadelestir(aramaKutusu.value.trim());

  const sonuc = kavramlar.filter(function (kavram) {
    const haftaUygun = seciliHafta === "tumu" || kavram.hafta === Number(seciliHafta);
    const metinUygun =
      sadelestir(kavram.terim).includes(aranan) ||
      sadelestir(kavram.tanim).includes(aranan);
    return haftaUygun && metinUygun;
  });

  kartlariCiz(sonuc);
}

aramaKutusu.addEventListener("input", listeyiGuncelle);

for (const dugme of haftaDugmeleri) {
  dugme.addEventListener("click", function () {
    document.querySelector(".haftalar .secili").classList.remove("secili");
    dugme.classList.add("secili");
    seciliHafta = dugme.dataset.hafta;
    listeyiGuncelle();
  });
}

// 4. Ek özellik: tema düğmesi
temaDugmesi.addEventListener("click", function () {
  const koyuMu = document.body.classList.toggle("koyu");
  temaDugmesi.textContent = koyuMu ? "Açık tema" : "Koyu tema";
});

kavramlariYukle();
