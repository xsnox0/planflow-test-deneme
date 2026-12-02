// =====================================================================
// ORTAK BİLEŞENLER
// Sayfalarda tekrar eden parçalar: başlık, tablo, filtre çipleri,
// sekmeler, bildirim balonu, boş durum.
// =====================================================================

// ---- Bildirim balonu (sağ üstte kısa mesaj) ----
function bildir(mesaj, tur = "bilgi") {
    const ikon = { bilgi: "information", basari: "check-circle", hata: "alert-circle" }[tur];
    const el = document.createElement("div");
    el.className = `balon ${tur}`;
    el.innerHTML = `<i class="mdi mdi-${ikon}"></i><div><b>${tur === "basari" ? "Başarılı" : "Bilgi"}</b><span>${mesaj}</span></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add("gorunur"), 10);
    setTimeout(() => { el.classList.remove("gorunur"); setTimeout(() => el.remove(), 300); }, 2600);
}
const henuzYok = ad => `bildir('“${ad}” henüz yazılmadı. Sıradaki adımda ekleyebiliriz.')`;

// ---- Sayfa başlığı ----
function baslik(ad, { sayi, alt, eylemler = "", ikon } = {}) {
    return `<div class="sayfa-baslik">
        ${ikon ? `<div class="baslik-ikon"><i class="mdi mdi-${ikon}"></i></div>` : ""}
        <div>
            <h1>${ad}${sayi != null ? ` <span class="baslik-sayi">${sayi}</span>` : ""}</h1>
            ${alt ? `<p class="baslik-alt">${alt}</p>` : ""}
        </div>
        ${eylemler ? `<div class="eylemler">${eylemler}</div>` : ""}
    </div>`;
}
const dugme = (yazi, { ikon, tur = "", onclick } = {}) =>
    `<button class="dugme ${tur}" onclick="${onclick || henuzYok(yazi)}">${ikon ? `<i class="mdi mdi-${ikon}"></i>` : ""}${yazi}</button>`;
const kareDugme = (ikon, baslikYazi, onclick) =>
    `<button class="ikon-dugme cerceveli" title="${baslikYazi}" onclick="${onclick || henuzYok(baslikYazi)}"><i class="mdi mdi-${ikon}"></i></button>`;

const aramaKutusu = (yer, oninput, genis = false) =>
    `<label class="liste-arama ${genis ? "genis" : ""}"><i class="mdi mdi-magnify"></i><input placeholder="${yer}" oninput="${oninput}"></label>`;

const rozet = (yazi, sinifAdi = "") => `<span class="etiket-rozet ${sinifAdi}">${yazi}</span>`;
const durumRozet = yazi => rozet(yazi, sinif(yazi));
const bosDurum = (ikon, baslikYazi, alt = "") =>
    `<div class="bos-buyuk"><i class="mdi mdi-${ikon}"></i><b>${baslikYazi}</b>${alt ? `<span>${alt}</span>` : ""}</div>`;
const paraYaz = (n, birim) => n == null ? "—" : `<b>${sayi(n)}</b> <small class="soluk">${birim}</small>`;

// ---- Özet kartları ----
const seritKart = (etiket, deger, alt, renk) => `
    <div class="kart serit-kart" style="--serit:${renk}">
        <div class="etiket">${etiket}</div>
        <div class="satir"><b style="color:${renk === "var(--mavi)" ? "var(--yazi)" : renk}">${deger}</b><span>${alt}</span></div>
    </div>`;
const noktaKart = (deger, etiket, renk) => `
    <div class="kart nokta-kart"><span class="nokta" style="background:${renk}"></span><div><b>${deger}</b><span>${etiket}</span></div></div>`;
const ikonKart = (ikon, deger, etiket, renk, alt = "") => `
    <div class="kart ikon-kart"><div class="ikon-daire" style="background:${renk}1F;color:${renk}"><i class="mdi mdi-${ikon}"></i></div>
    <div><b style="color:${renk}">${deger}</b><span>${etiket}</span>${alt ? `<small>${alt}</small>` : ""}</div></div>`;
const kutuKart = (etiket, deger, renk = "var(--yazi)") => `
    <div class="kart kutu-kart"><span>${etiket}</span><b style="color:${renk}">${deger}</b></div>`;

// ---- Sekmeler: aynı "grup" içindeki düğmelerden biri seçilince ilgili bölüm görünür ----
function sekmeSec(btn, grup, hedef) {
    document.querySelectorAll(`[data-sekme-dugme="${grup}"]`).forEach(b => b.classList.toggle("aktif", b === btn));
    document.querySelectorAll(`[data-sekme="${grup}"]`).forEach(p => p.hidden = p.dataset.hedef !== hedef);
}

// ---- Basit liste araması: kutunun bulunduğu kolondaki [data-ara] öğelerini süzer ----
function listeAra(input, kapsayici) {
    const q = input.value.toLocaleLowerCase("tr-TR");
    input.closest(kapsayici).querySelectorAll("[data-ara]").forEach(el => {
        el.hidden = q && !el.dataset.ara.toLocaleLowerCase("tr-TR").includes(q);
    });
}

// =====================================================================
// TABLO BİLEŞENİ
// tablo("id", { kolonlar, satirlar, ara: ["alan", ...], boyut: 25 })
// kolon: { b: "BAŞLIK", a: "alan" } ya da { b, ciz: satir => html, sinif: "sag" }
// =====================================================================
const TABLOLAR = {};

function tablo(id, ayar) {
    TABLOLAR[id] = { boyut: 25, sayfa: 1, arama: "", filtreler: {}, siralama: null, ara: [], ...ayar };
    return `<div class="kart tablo-kart" id="tablo-${id}">${tabloIc(id)}</div>`;
}

function tabloSuz(id) {
    const t = TABLOLAR[id];
    let s = t.satirlar;
    Object.values(t.filtreler).forEach(fn => { if (fn) s = s.filter(fn); });
    if (t.arama) {
        const q = t.arama.toLocaleLowerCase("tr-TR");
        s = s.filter(r => t.ara.some(a => String(r[a] ?? "").toLocaleLowerCase("tr-TR").includes(q)));
    }
    if (t.siralama) s = [...s].sort(t.siralama);
    return s;
}

function tabloIc(id) {
    const t = TABLOLAR[id], hepsi = tabloSuz(id);
    const sayfaSayisi = Math.max(1, Math.ceil(hepsi.length / t.boyut));
    t.sayfa = Math.min(t.sayfa, sayfaSayisi);
    const bas_ = (t.sayfa - 1) * t.boyut, gorunen = t.sayfalama === false ? hepsi : hepsi.slice(bas_, bas_ + t.boyut);

    const secimKolonu = t.secim ? `<th class="dar"><input type="checkbox" onclick="tumunuSec(this)"></th>` : "";
    const govde = gorunen.length
        ? gorunen.map(r => `<tr ${t.satirTik ? `class="tiklanir" onclick="${t.satirTik(r)}"` : ""}>
            ${t.secim ? `<td class="dar"><input type="checkbox" onclick="event.stopPropagation()"></td>` : ""}
            ${t.kolonlar.map(k => `<td class="${k.sinif || ""}">${k.ciz ? k.ciz(r) : (r[k.a] ?? "—")}</td>`).join("")}</tr>`).join("")
        : `<tr><td colspan="${t.kolonlar.length + (t.secim ? 1 : 0)}">${bosDurum("magnify-close", "Kayıt bulunamadı", "Arama veya filtreleri değiştirmeyi deneyin.")}</td></tr>`;

    const sayfalar = [];
    for (let i = Math.max(1, t.sayfa - 2); i <= Math.min(sayfaSayisi, t.sayfa + 2); i++) sayfalar.push(i);
    const alt = t.sayfalama === false ? "" : `
        <div class="tablo-alt">
            <label>Sayfa başına <select onchange="tabloBoyut('${id}', this.value)">
                ${[10, 25, 50].map(n => `<option ${n === t.boyut ? "selected" : ""}>${n}</option>`).join("")}</select></label>
            <div class="sayfalama">
                <span>${hepsi.length ? bas_ + 1 : 0}–${Math.min(bas_ + t.boyut, hepsi.length)} / ${hepsi.length}</span>
                <button onclick="tabloSayfa('${id}', ${t.sayfa - 1})" ${t.sayfa === 1 ? "disabled" : ""}><i class="mdi mdi-chevron-left"></i></button>
                ${sayfalar.map(i => `<button class="${i === t.sayfa ? "aktif" : ""}" onclick="tabloSayfa('${id}', ${i})">${i}</button>`).join("")}
                <button onclick="tabloSayfa('${id}', ${t.sayfa + 1})" ${t.sayfa === sayfaSayisi ? "disabled" : ""}><i class="mdi mdi-chevron-right"></i></button>
            </div>
        </div>`;

    return `<div class="tablo-kaydir"><table>
        <thead><tr>${secimKolonu}${t.kolonlar.map(k => `<th class="${k.sinif || ""}">${k.b}</th>`).join("")}</tr></thead>
        <tbody>${govde}</tbody></table></div>${alt}`;
}

function tabloYenile(id) { const el = document.getElementById(`tablo-${id}`); if (el) el.innerHTML = tabloIc(id); }
function tabloAra(id, q) { TABLOLAR[id].arama = q; TABLOLAR[id].sayfa = 1; tabloYenile(id); }
function tabloSayfa(id, n) { TABLOLAR[id].sayfa = n; tabloYenile(id); }
function tabloBoyut(id, n) { TABLOLAR[id].boyut = +n; TABLOLAR[id].sayfa = 1; tabloYenile(id); }
function tabloFiltre(id, ad, fn) { TABLOLAR[id].filtreler[ad] = fn; TABLOLAR[id].sayfa = 1; tabloYenile(id); }
function tabloSirala(id, fn) { TABLOLAR[id].siralama = fn; tabloYenile(id); }
function tumunuSec(kutu) {
    kutu.closest("table").querySelectorAll("tbody input[type=checkbox]").forEach(c => c.checked = kutu.checked);
}

// ---- Filtre çipleri: bir tablonun ya da bir çizim fonksiyonunun filtresini değiştirir ----
const CIPLER = {};
function cipler(anahtar, secenekler, hedef) {
    // secenekler: [{ etiket, sayi, fn, renk }]; hedef: (fn) => void
    CIPLER[anahtar] = { secenekler, hedef };
    return `<div class="cipler">${secenekler.map((s, i) => `
        <button class="cip ${i === 0 ? "aktif" : ""}" onclick="cipTikla(this, '${anahtar}', ${i})">
            ${s.renk ? `<span class="nokta" style="background:${s.renk}"></span>` : ""}${s.etiket}
            ${s.sayi != null ? `<em>${s.sayi}</em>` : ""}</button>`).join("")}</div>`;
}
function cipTikla(btn, anahtar, i) {
    btn.parentElement.querySelectorAll(".cip").forEach(b => b.classList.toggle("aktif", b === btn));
    const c = CIPLER[anahtar];
    c.hedef(c.secenekler[i].fn || null);
}

// ---- Canlı ekran başlığı (İş Planlama, Üretim Holleri) ----
function canliBaslik(ad) {
    const s = new Date();
    return `<div class="canli-ust">
        <button class="canli-menu" onclick="document.getElementById('uygulama').classList.add('menu-acik')"><i class="mdi mdi-menu"></i></button>
        <span class="canli-nokta"></span><b>ENG LIVE</b><span class="ayrac-cizgi"></span><span class="canli-ad">${ad}</span>
        <span class="canli-saat">${s.getDate()} ${["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"][s.getMonth()]} ${s.getFullYear()} · ${s.toLocaleTimeString("tr-TR")}</span>
    </div>`;
}
