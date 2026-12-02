// =====================================================================
// MENÜ TANIMI
// Yeni bir modül eklerken önce buraya bir satır ekleyin, sonra aşağıdaki
// SAYFALAR nesnesine aynı "id" ile bir çizim fonksiyonu yazın.
// =====================================================================
const MENU = [
    { ogeler: [{ id: "dashboard", ad: "Dashboard", ikon: "view-dashboard-outline" }] },
    {
        baslik: "ÜRETİM",
        ogeler: [
            { id: "siparisler", ad: "Siparişler", ikon: "file-document-outline" },
            { id: "siparis-takip", ad: "Sipariş Takip", ikon: "chart-timeline-variant" },
            { id: "siparis-tablolari", ad: "Sipariş Tabloları", ikon: "table-large" },
            { id: "is-planlama", ad: "İş Planlama", ikon: "clipboard-text-clock-outline" },
            { id: "operasyonlar", ad: "Operasyonlar", ikon: "cog-outline" },
            { id: "dosya-yonetimi", ad: "Dosya Yönetimi", ikon: "folder-outline" },
            { id: "tezgahlar", ad: "Tezgahlar", ikon: "robot-industrial-outline" },
            { id: "tezgah-loglari", ad: "Tezgah Logları", ikon: "text-box-search-outline" },
            { id: "uretim-holleri", ad: "Üretim Holleri", ikon: "factory" },
            { id: "denetim", ad: "Denetim Çağrıları", ikon: "account-alert-outline" },
            { id: "ust-yukleniciler", ad: "Üst Yükleniciler", ikon: "domain" },
            { id: "alt-yukleniciler", ad: "Alt Yükleniciler", ikon: "truck-outline" },
        ],
    },
    {
        baslik: "KAYNAKLAR",
        ogeler: [
            { id: "personel", ad: "Personel & Kullanıcılar", ikon: "account-group-outline" },
            { id: "departmanlar", ad: "Departmanlar", ikon: "office-building-outline" },
            { id: "hammadde-stok", ad: "Hammadde & Stok", ikon: "package-variant-closed" },
        ],
    },
    {
        baslik: "TEDARİK",
        ogeler: [
            { id: "satin-alma", ad: "Satın Alma", ikon: "cart-outline" },
            { id: "hammadde-tedarikcileri", ad: "Hammadde Tedarikçileri", ikon: "handshake-outline" },
        ],
    },
    {
        baslik: "KALİTE",
        ogeler: [
            { id: "uretim-kalite", ad: "Üretim Kalite Kontrol", ikon: "check-decagram-outline" },
            { id: "giris-kalite", ad: "Giriş Kalite Kontrol", ikon: "clipboard-check-outline" },
        ],
    },
    { baslik: "SEVKİYAT", ogeler: [{ id: "sevkiyat", ad: "Sevkiyat", ikon: "truck-delivery-outline" }] },
    {
        baslik: "SİSTEM",
        ogeler: [
            { id: "aktivite-loglari", ad: "Aktivite Logları", ikon: "history" },
            { id: "operasyon-tanimlari", ad: "Operasyon Tanımları", ikon: "format-list-bulleted-type" },
        ],
    },
];

const tumOgeler = MENU.flatMap(g => g.ogeler);
const sayi = n => n.toLocaleString("tr-TR");
const bas = ad => ad.split(" ").map(k => k[0]).join("").slice(0, 2).toUpperCase();
const sinif = metin => metin.toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/\s+/g, "-");

// =====================================================================
// SOL MENÜ
// =====================================================================
function menuyuCiz() {
    const gruplar = MENU.map(g => `
        ${g.baslik ? `<div class="menu-grup-baslik">${g.baslik}</div>` : ""}
        ${g.ogeler.map(o => `
            <a class="menu-oge" href="#${o.id}" data-id="${o.id}" title="${o.ad}">
                <i class="mdi mdi-${o.ikon}"></i><span>${o.ad}</span>
                ${ROZETLER[o.id] ? `<em class="menu-rozet">${ROZETLER[o.id]}</em>` : ""}
            </a>`).join("")}
    `).join("");

    document.getElementById("yanMenu").innerHTML = `
        <div class="menu-ust">
            <div class="logo-ikon"><i class="mdi mdi-check"></i></div>
            <div class="logo-yazi">ENG Flow</div>
            <button class="daralt-dugme" id="daraltDugme" title="Menüyü daralt"><i class="mdi mdi-chevron-left"></i></button>
        </div>
        <nav class="menu-liste">${gruplar}</nav>
        <div class="menu-kullanici">
            <div class="avatar">${bas(KULLANICI.ad)}</div>
            <div class="kullanici-bilgi">
                <div class="kullanici-ad">${KULLANICI.ad}</div>
                <div class="kullanici-rol">${KULLANICI.rol}</div>
            </div>
        </div>`;

    const uygulama = document.getElementById("uygulama");
    document.getElementById("daraltDugme").onclick = () => {
        uygulama.classList.toggle("dar");
        localStorage.setItem("menuDar", uygulama.classList.contains("dar") ? "1" : "");
    };
    if (localStorage.getItem("menuDar")) uygulama.classList.add("dar");

    // Mobilde menü aç/kapat
    document.getElementById("mobilMenuDugme").onclick = () => uygulama.classList.add("menu-acik");
    document.getElementById("yanMenuPerde").onclick = () => uygulama.classList.remove("menu-acik");
}

// =====================================================================
// SAYFA YÖNLENDİRME
// Adres: #sayfa-adi veya #sayfa-adi/parametre (örn. #uretim-holleri/4,
// #akis-tahtasi/ie202610346). Parametreler çizim fonksiyonuna dizi olarak gelir.
// =====================================================================
const GIZLI_SAYFALAR = {}; // menüde görünmeyen sayfalar (akis.js ekler)

function sayfayiAc() {
    const [id, ...param] = (location.hash.slice(1) || "dashboard").split("/").map(decodeURIComponent);
    const oge = tumOgeler.find(o => o.id === id) || GIZLI_SAYFALAR[id] || tumOgeler[0];

    document.querySelectorAll(".menu-oge").forEach(a => a.classList.toggle("aktif", a.dataset.id === (oge.menu || oge.id)));
    document.getElementById("kirinti").textContent = oge.ad;
    document.title = `${oge.ad} | PlanFlow Klon`;
    const uygulama = document.getElementById("uygulama");
    uygulama.classList.remove("menu-acik");
    uygulama.classList.toggle("tam-ekran", !!TAM_EKRAN[oge.id]);

    const ciz = SAYFALAR[oge.id] || yapimAsamasinda;
    document.getElementById("icerik").innerHTML = ciz(oge, param);
    window.scrollTo(0, 0);
}

function yapimAsamasinda(oge) {
    return `
        <div class="sayfa-baslik"><h1>${oge.ad}</h1></div>
        <div class="kart yapim-asamasinda">
            <i class="mdi mdi-${oge.ikon}"></i>
            <h2>Bu sayfa henüz yazılmadı</h2>
            <p>PlanFlow'daki "${oge.ad}" ekranını inceleyip buraya ekleyeceğiz.</p>
        </div>`;
}

// =====================================================================
// DASHBOARD
// =====================================================================
function dashboard() {
    const saat = new Date().toLocaleTimeString("tr-TR");
    return `
        <div class="sayfa-baslik">
            <h1>Dashboard</h1><span class="son">Son: ${saat}</span>
            <div class="eylemler">
                <button class="dugme birincil"><i class="mdi mdi-tune-variant"></i>Özelleştir</button>
                <button class="dugme" onclick="sayfayiAc()"><i class="mdi mdi-refresh"></i>Yenile</button>
            </div>
        </div>
        ${ozetKartlari()}
        <div class="panel-satir">
            ${veriGirisiPaneli()}${makinaDurumuPaneli()}${operatorPaneli()}${haftalikUretimPaneli()}${kalitePaneli()}
        </div>
        <div class="orta-satir">
            ${makinaTablosu()}
            <div class="sag-sutun">${bildirimler()}${duyuru(0)}</div>
        </div>
        <div class="bolum-baslik">HIZLI BİLGİLER</div>
        <div class="bilgi-izgara">
            ${sonSiparisler()}${aktifMakineler()}${bekleyenKalite()}${bugunkuUretim()}
            ${personelKonumlari()}${dusukStok()}${oncelikliSiparisler()}${tezgahIsYuku()}
            ${prosesSure()}${terminTakibi()}${bugunkuSevkiyat()}${altYukleniciKartlari()}
        </div>`;
}

function ozetKartlari() {
    const kartlar = [
        ["Aktif Makina", OZET.aktifMakina, "var(--mavi)", "tezgahlar"],
        ["Toplam Personel", OZET.toplamPersonel, "var(--turuncu)", "personel"],
        ["Toplam Üretim", OZET.toplamUretim, "var(--turuncu)", "operasyonlar"],
        ["Bekleyen İş", OZET.bekleyenIs, "var(--turuncu)", "is-planlama"],
        ["Bekleyen Sipariş", OZET.bekleyenSiparis, "var(--turuncu)", "siparisler"],
        ["Bekleyen Kalite", OZET.bekleyenKalite, "var(--turuncu)", "uretim-kalite"],
        ["Sevkiyata Hazır", OZET.sevkiyataHazir, "var(--turuncu)", "sevkiyat"],
        ["Bekleyen Satın Alma", OZET.bekleyenSatinAlma, "var(--turuncu)", "satin-alma"],
    ];
    return `<div class="ozet-satir">${kartlar.map(([etiket, deger, renk, hedef]) => `
        <a class="kart ozet-kart" href="#${hedef}" style="--serit:${renk}">
            <div class="etiket">${etiket}</div>
            <div class="deger">${sayi(deger)}</div>
            <div class="alt">Detaylar için tıklayın →</div>
        </a>`).join("")}</div>`;
}

function veriGirisiPaneli() {
    return `<div class="kart panel">
        <div class="panel-baslik"><h3>Veri Girişi İlerleme</h3></div>
        <div class="ilerleme-cubuklar">${VERI_GIRISI.map(v => `
            <div class="ilerleme-sutun">
                <div class="ilerleme-yuzde">%${v.yuzde}</div>
                <div class="ilerleme-yol"><div class="ilerleme-dolu" style="height:${v.yuzde}%"></div></div>
                <div class="ilerleme-ad">${v.ad}</div>
            </div>`).join("")}
        </div></div>`;
}

function makinaDurumuPaneli() {
    const say = d => MAKINALAR.filter(m => m.durum === d).length;
    const dilimler = [["aktif", "Aktif", "#3B6FE0"], ["bakim", "Bakım", "var(--turuncu)"], ["durdu", "Durdu", "#EF4444"]];
    const toplam = MAKINALAR.length, cevre = 2 * Math.PI * 42;
    let kayma = 0;
    const halkalar = dilimler.map(([d, , renk]) => {
        const uzunluk = (say(d) / toplam) * cevre;
        const h = `<circle cx="50" cy="50" r="42" fill="none" stroke="${renk}" stroke-width="12"
            stroke-dasharray="${uzunluk} ${cevre - uzunluk}" stroke-dashoffset="${-kayma}"/>`;
        kayma += uzunluk;
        return h;
    }).join("");
    return `<div class="kart panel">
        <div class="panel-baslik"><h3>Makina Durumu</h3><button class="ikon-dugme"><i class="mdi mdi-dots-horizontal"></i></button></div>
        <div class="halka-kutu">
            <div class="halka"><svg viewBox="0 0 100 100">${halkalar}</svg>
                <div class="halka-orta"><b>${toplam}</b><small>Toplam</small></div></div>
            <div class="gosterge">${dilimler.map(([d, ad, renk]) => `<span style="--renk:${renk}">${ad} (${say(d)})</span>`).join("")}</div>
        </div></div>`;
}

function operatorPaneli() {
    return `<div class="kart panel">
        <div class="panel-baslik"><h3>Operatör Durumu</h3></div>
        <div class="operator-kutular">
            <div class="operator-kutu basinda">Makina Başında <b>${OPERATOR_DURUMU.makinaBasinda}</b></div>
            <div class="operator-kutu bosta">Boşta / Beklemede <b>${OPERATOR_DURUMU.bosta}</b></div>
        </div></div>`;
}

function haftalikUretimPaneli() {
    const enCok = Math.max(1, ...HAFTALIK_URETIM.map(g => g.adet));
    return `<div class="kart panel">
        <div class="panel-baslik"><h3>Haftalık Üretim</h3></div>
        <div class="hafta-cubuklar">${HAFTALIK_URETIM.map((g, i) => `
            <div class="hafta-sutun ${i === HAFTALIK_URETIM.length - 1 ? "bugun" : ""}">
                <div class="hafta-deger">${g.adet}</div>
                <div class="hafta-cubuk" style="height:${(g.adet / enCok) * 150}px"></div>
                <div class="hafta-gun">${g.gun}</div>
            </div>`).join("")}
        </div></div>`;
}

function kalitePaneli() {
    const t = KALITE.onayli + KALITE.reddedildi + KALITE.hurda;
    const y = n => (n / t * 100).toFixed(1) + "%";
    return `<div class="kart panel">
        <div class="panel-baslik"><h3>Kalite Oranları</h3></div>
        <div class="kalite-kutular">
            <div class="kalite-kutu onay"><b>${y(KALITE.onayli)}</b><span>Onaylı</span><small>(${KALITE.onayli} adet)</small></div>
            <div class="kalite-kutu red"><b>${y(KALITE.reddedildi)}</b><span>Reddedildi</span><small>(${KALITE.reddedildi} adet)</small></div>
            <div class="kalite-kutu hurda"><b>${y(KALITE.hurda)}</b><span>Hurda</span><small>(${KALITE.hurda} adet)</small></div>
        </div>
        <div class="kalite-toplam">Toplam: ${sayi(t)} muayene</div></div>`;
}

function makinaTablosu() {
    const durumAd = { aktif: "Aktif", bakim: "Bakım", durdu: "Durdu" };
    return `<div class="kart tablo-kart">
        <div class="tablo-ust">
            <div><h3>Üretim Makinaları</h3><p>Teknik özellikler ve anlık durumlar</p></div>
            <a class="dugme kucuk" href="#tezgahlar"><i class="mdi mdi-view-list-outline"></i>Tümünü Gör</a>
        </div>
        <table>
            <thead><tr><th>MAKİNA</th><th>KOD</th><th>DURUM</th><th>LOKASYON</th></tr></thead>
            <tbody>${MAKINALAR.map(m => `
                <tr>
                    <td><div class="makina-hucre"><div class="makina-ikon"><i class="mdi mdi-cog-outline"></i></div>
                        <div><b>${m.ad}</b><small>${m.model}</small></div></div></td>
                    <td>${m.kod}</td>
                    <td><span class="etiket-rozet ${m.durum}">${durumAd[m.durum]}</span></td>
                    <td>${m.hol}</td>
                </tr>`).join("")}
            </tbody>
        </table></div>`;
}

function bildirimler() {
    return `<div class="kart bildirim-kart"><h3>Bildirimler</h3>
        ${BILDIRIMLER.map(b => `<div class="bildirim"><time>${b.saat}</time><span class="n"></span><p>${b.metin}</p></div>`).join("")}
    </div>`;
}

let duyuruSira = 0;
function duyuru(sira) {
    const d = DUYURULAR[sira];
    return `<div class="duyuru ${d.renk}" id="duyuru">
        <i class="mdi mdi-${d.ikon}"></i><h4>${d.baslik}</h4><p>${d.metin}</p>
        <div class="duyuru-alt">
            <div class="duyuru-nokta">${DUYURULAR.map((_, i) => `<span class="${i === sira ? "aktif" : ""}"></span>`).join("")}</div>
            <div class="duyuru-oklar">
                <button onclick="duyuruDegistir(-1)"><i class="mdi mdi-chevron-left"></i></button>
                <button onclick="duyuruDegistir(1)"><i class="mdi mdi-chevron-right"></i></button>
            </div>
        </div></div>`;
}
function duyuruDegistir(yon) {
    duyuruSira = (duyuruSira + yon + DUYURULAR.length) % DUYURULAR.length;
    document.getElementById("duyuru").outerHTML = duyuru(duyuruSira);
}

// ---- Hızlı bilgi kartları ----
function bilgiKart(baslik, ikon, renk, hedef, govde, etiketler = "") {
    return `<div class="kart bilgi-kart">
        <div class="bilgi-ust">
            <div class="bilgi-ikon" style="background:${renk}1A;color:${renk}"><i class="mdi mdi-${ikon}"></i></div>
            <h3>${baslik}</h3>
            ${hedef ? `<a class="tumu" href="#${hedef}">Tümünü Gör →</a>` : ""}
            ${etiketler ? `<div class="mini-etiketler" style="width:100%">${etiketler}</div>` : ""}
        </div>${govde}</div>`;
}
const bos = (metin, ikon = "check-circle-outline") => `<div class="bos-durum"><i class="mdi mdi-${ikon}"></i>${metin}</div>`;

function sonSiparisler() {
    return bilgiKart("Son Siparişler", "file-document-outline", "#0071E3", "siparisler",
        SON_SIPARISLER.map(s => `<div class="liste-oge"><div>
            <b>${s.no}</b> <span class="etiket-rozet ${sinif(s.durum)}">${s.durum}</span>
            <div class="ikincil"><i class="mdi mdi-domain"></i> ${s.musteri}</div>
            <div class="ikincil"><i class="mdi mdi-package-variant"></i> ${s.kalem} kalem · ${s.adet} adet</div>
        </div><div class="tutar">${s.tutar}</div></div>`).join(""));
}

function aktifMakineler() {
    return bilgiKart("Aktif Makineler", "cog-outline", "#22C55E", "tezgahlar",
        MAKINALAR.filter(m => m.durum === "aktif").slice(0, 5).map(m => `
            <div class="liste-oge duz"><div style="display:flex;gap:10px;align-items:center">
                <span class="durum-nokta"></span><div><b>${m.ad}</b><div class="ikincil">${m.operator} operatör</div></div>
            </div></div>`).join(""));
}

function bekleyenKalite() {
    return bilgiKart("Bekleyen Kalite Kontrol", "clipboard-check-outline", "#EC4899", "uretim-kalite",
        BEKLEYEN_KALITE.map(k => `<div class="liste-oge" style="border-color:#EC4899"><div>
            <b>${k.no}</b><div class="ikincil">${k.parca}</div></div><b>${k.adet} ad</b></div>`).join(""));
}

function bugunkuUretim() {
    return bilgiKart("Bugünkü Üretim", "chart-bar", "#6366F1", null,
        `<div class="iki-sayi"><div><b>${BUGUNKU_URETIM.tamamlananIs}</b><span>Tamamlanan İş</span></div>
         <div><b>${sayi(BUGUNKU_URETIM.toplamAdet)}</b><span>Toplam Adet</span></div></div>`);
}

function personelKonumlari() {
    return bilgiKart("Personel Konumları", "map-marker-account-outline", "#0071E3", "personel",
        PERSONEL_KONUMLARI.map(p => `<div class="liste-oge duz"><div style="display:flex;gap:10px;align-items:center">
            <div class="avatar" style="width:28px;height:28px;font-size:11px">${bas(p.ad)}</div>
            <div><b>${p.ad}</b><div class="ikincil">${p.makina}</div></div></div></div>`).join(""));
}

function dusukStok() {
    return bilgiKart("Düşük Stok Uyarısı", "alert-outline", "#F59E0B", "hammadde-stok",
        DUSUK_STOK.length
            ? DUSUK_STOK.map(s => `<div class="liste-oge" style="border-color:var(--sari)"><div><b>${s.ad}</b>
                <div class="ikincil">Eşik: ${s.esik}</div></div><b style="color:var(--kirmizi)">${s.miktar}</b></div>`).join("")
            : bos("Stok sorunu yok 👍"));
}

function oncelikliSiparisler() {
    const o = ONCELIKLI_SIPARISLER;
    const satir = (s, renk) => `<div class="liste-oge" style="border-color:${renk}"><b>${s.no}</b>
        <span class="ikincil">${s.kalem} kalem</span></div>`;
    return bilgiKart("Öncelikli Siparişler", "flag-outline", "#DC2626", "siparisler",
        `<div class="alt-baslik">🔴 ACİL SİPARİŞLER</div>${o.acil.map(s => satir(s, "var(--kirmizi)")).join("")}
         <div class="alt-baslik">🟠 YÜKSEK ÖNCELİK</div>${o.yuksek.map(s => satir(s, "var(--turuncu)")).join("")}`,
        `<span class="mini-etiket kirmizi">🔴 ${o.acil.length} Acil</span><span class="mini-etiket turuncu">🟠 ${o.yuksek.length} Yüksek</span>`);
}

function tezgahIsYuku() {
    return bilgiKart("Tezgah İş Yükü", "robot-industrial-outline", "#6366F1", "is-planlama",
        TEZGAH_IS_YUKU.map(t => `<div class="liste-oge" style="border-color:var(--mor)"><div>
            <b>${t.makina}</b> <span class="ikincil">(${t.kod})</span>
            <div class="ikincil">▶ ${t.isEmri} · ${t.bekleyen} iş bekliyor</div></div>
            <div style="text-align:right"><b>${t.sure}</b><div class="ikincil">tahmini süre</div></div></div>`).join(""),
        `<span class="mini-etiket mavi">🔧 ${TEZGAH_IS_YUKU.length} Yoğun</span>`);
}

function prosesSure() {
    return bilgiKart("Proses Süre Takibi", "timer-outline", "#22C55E", "operasyonlar", bos("Tüm prosesler normal seyrediyor"));
}

function terminTakibi() {
    const t = TERMIN_TAKIBI;
    return bilgiKart("Sipariş Termin Takibi", "calendar-clock", "#DC2626", "siparis-takip",
        `<div class="alt-baslik">🚨 TERMİN GEÇMİŞ</div>
         ${t.gecmis.map(s => `<div class="liste-oge" style="border-color:var(--kirmizi)"><b>${s.no}</b><span style="color:var(--kirmizi);font-weight:600">${s.gun} gün geçti</span></div>`).join("")}
         <div class="alt-baslik">📅 BUGÜN TERMİN</div>
         ${t.bugun.map(s => `<div class="liste-oge" style="border-color:var(--turuncu)"><b>${s.no}</b><span style="color:#B45309;font-weight:700">BUGÜN!</span></div>`).join("")}
         <div class="alt-baslik">🗓️ YAKLAŞAN</div>
         ${t.yaklasan.map(s => `<div class="liste-oge"><b>${s.no}</b><span class="ikincil">${s.gun} gün</span></div>`).join("")}`,
        `<span class="mini-etiket kirmizi">⚠️ ${t.gecmis.length} GEÇMİŞ</span><span class="mini-etiket turuncu">📅 ${t.bugun.length} BUGÜN</span><span class="mini-etiket mavi">🗓️ ${t.yaklasan.length} Yaklaşıyor</span>`);
}

function bugunkuSevkiyat() {
    return bilgiKart("Bugünkü Sevkiyatlar", "truck-delivery-outline", "#0071E3", "sevkiyat",
        BUGUNKU_SEVKIYATLAR.length ? "" : bos("Bugün için sevkiyat planı yok", "package-variant"),
        `<span class="mini-etiket yesil">✅ 0 Sevk Edildi</span>`);
}

function altYukleniciKartlari() {
    return bilgiKart("Alt Yüklenici Takibi", "truck-outline", "#F59E0B", "alt-yukleniciler",
            bos("Alt yüklenicide bekleyen iş yok"), `<span class="mini-etiket">🏭 ${ALT_YUKLENICI_ISLEMDE.length} İşlemde</span>`)
        + bilgiKart("Alt Yüklenicide Bekleyenler", "truck-fast-outline", "#F59E0B", "alt-yukleniciler",
            bos("Alt yüklenicide bekleyen iş yok"), `<span class="mini-etiket">🏭 ${ALT_YUKLENICIDE_BEKLEYEN.length} Sipariş</span><span class="mini-etiket">📦 0 Adet</span>`)
        + bilgiKart("Alt Yükleniciden Gelenler", "truck-check-outline", "#22C55E", "alt-yukleniciler",
            bos("Alt yükleniciden gelen iş yok", "package-variant"), `<span class="mini-etiket turuncu">⏳ 0 GKK Bekliyor</span><span class="mini-etiket yesil">✅ ${ALT_YUKLENICIDEN_GELEN.length} Tamamlandı</span>`);
}

// =====================================================================
// SAYFA LİSTESİ: menüdeki id → çizim fonksiyonu
// Yazılmamış sayfalar otomatik olarak "yapım aşamasında" gösterilir.
// Diğer modüller sayfalar.js içinde bu nesneye eklenir.
// =====================================================================
const SAYFALAR = {
    dashboard,
};
const TAM_EKRAN = {};

// Bütün dosyalar yüklendikten sonra başla (sayfalar.js app.js'ten sonra gelir)
document.addEventListener("DOMContentLoaded", () => {
    menuyuCiz();
    window.addEventListener("hashchange", sayfayiAc);
    sayfayiAc();
});
