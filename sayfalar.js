// =====================================================================
// MODÜL SAYFALARI
// Her fonksiyon bir menü öğesinin sayfasını çizer. En altta SAYFALAR'a
// eklenir. Veriler ornek-veri.js içindedir.
// =====================================================================

const yuzde = (a, b) => b ? Math.round(a / b * 100) : 0;

// ---------------------------------------------------------------------
// SİPARİŞLER
// ---------------------------------------------------------------------
function siparisler() {
    const say = fn => { const s = SIPARISLER.filter(fn); return [s.length, s.reduce((t, x) => t + x.kalem, 0)]; };
    const [u, uk] = say(s => s.durum === "Onaylandı"), [a, ak] = say(s => s.durum === "Taslak"),
          [g, gk] = say(s => s.gecikti), [t, tk] = say(s => s.durum === "Tamamlandı");
    const renk = { "Onaylandı": "var(--turuncu)", "Taslak": "var(--mor)", "İptal Edildi": "var(--kirmizi)", "Tamamlandı": "var(--yesil)" };
    return baslik("Siparişler", { sayi: SIPARISLER.length, eylemler: dugme("Yeni Sipariş", { ikon: "plus", tur: "birincil" }) }) + `
        <div class="kart-satir dort">
            ${seritKart("Üretimde", u, `Sipariş · ${uk} kalem`, "var(--mavi)")}
            ${seritKart("Açık Kalem", a, `Sipariş · ${ak} kalem`, "var(--turuncu)")}
            ${seritKart("Geciken", g, `Sipariş · ${gk} kalem`, "var(--kirmizi)")}
            ${seritKart("Tamamlanan", t, `Sipariş · ${tk} kalem`, "var(--yesil)")}
        </div>
        <div class="arac-cubugu">
            ${aramaKutusu("Sipariş no, iş emri, PN veya firma ara...", "tabloAra('siparis', this.value)", true)}
            <select class="secim" onchange="tabloFiltre('siparis','durum', this.value ? r => r.durum === this.value : null)">
                <option value="">Durum: tümü</option>${Object.keys(renk).map(d => `<option>${d}</option>`).join("")}
            </select>
            ${dugme("Sipariş Tarihi", { ikon: "calendar-range" })}
            <select class="secim" onchange="tabloSirala('siparis', this.value === 'eski' ? (a,b) => b.no.localeCompare(a.no) : this.value === 'tutar' ? (a,b) => b.tutar - a.tutar : null)">
                <option value="">Sırala: en yeni</option><option value="eski">En eski</option><option value="tutar">Tutar (yüksek önce)</option>
            </select>
        </div>
        ${tablo("siparis", {
            satirlar: SIPARISLER, ara: ["no", "musteri"],
            kolonlar: [
                { b: "SİPARİŞ", ciz: r => `<div class="ikili"><span class="nokta" style="background:${renk[r.durum]}"></span>
                    <div><b>${r.no.slice(0, -3)}<span class="mavi-yazi">${r.no.slice(-3)}</span></b><small>${r.musteri}</small></div></div>` },
                { b: "TARİH", ciz: r => `<b class="normal">${r.tarih}</b><small>Giriş: ${r.giris}</small>` },
                { b: "DURUM", ciz: r => durumRozet(r.durum) },
                { b: "TUTAR", sinif: "sag", ciz: r => paraYaz(r.tutar, r.para) },
                { b: "", sinif: "dar", ciz: () => `<button class="ikon-dugme kucuk" onclick="${henuzYok("Sipariş menüsü")}"><i class="mdi mdi-dots-horizontal"></i></button>` },
            ],
        })}`;
}

// ---------------------------------------------------------------------
// SİPARİŞ TAKİP
// ---------------------------------------------------------------------
function siparisTakip() {
    return baslik("Sipariş Takip") + `
        <div class="kart secim-karti">
            <div class="bilgi-ikon" style="background:#0071E31A;color:var(--mavi)"><i class="mdi mdi-clipboard-search-outline"></i></div>
            <div><b>Sipariş Seçin</b><small>Takip etmek istediğiniz siparişi seçin</small></div>
            <select class="secim" onchange="siparisSurecCiz(this.value)">
                <option value="">Sipariş seçin…</option>
                ${SIPARISLER.filter(s => s.durum !== "İptal Edildi").map((s, i) => `<option value="${i}">${s.no} — ${s.musteri}</option>`).join("")}
            </select>
        </div>
        <div id="surec">${bosDurum("clipboard-text-outline", "", "Süreç takibini görüntülemek için bir sipariş seçin")}</div>`;
}
function siparisSurecCiz(i) {
    const el = document.getElementById("surec");
    if (i === "") { el.innerHTML = bosDurum("clipboard-text-outline", "", "Süreç takibini görüntülemek için bir sipariş seçin"); return; }
    const s = SIPARISLER.filter(x => x.durum !== "İptal Edildi")[+i];
    const ilerleme = s.durum === "Tamamlandı" ? 5 : s.durum === "Taslak" ? 1 : 2 + (+i % 3);
    const adimlar = [
        ["file-document-check-outline", "Sipariş alındı", `${s.tarih} · ${s.kalem} kalem, ${s.adet} adet`],
        ["clipboard-list-outline", "İş emirleri açıldı", `${s.kalem} iş emri oluşturuldu`],
        ["robot-industrial-outline", "Üretimde", `${Math.min(s.kalem, ilerleme)} / ${s.kalem} kalem üretimde`],
        ["check-decagram-outline", "Kalite kontrol", "Son kontrol ve ölçüm"],
        ["truck-delivery-outline", "Sevkiyat", `Termin: ${tarihYaz(s.termin)}`],
    ];
    el.innerHTML = `<div class="kart surec-kart">
        <div class="surec-ust"><div><h3>${s.no}</h3><small>${s.musteri}</small></div>${durumRozet(s.durum)}
            ${s.gecikti ? rozet("Termin geçti", "iptal-edildi") : ""}</div>
        <div class="surec-adimlar">${adimlar.map(([ikon, ad, alt], k) => `
            <div class="surec-adim ${k < ilerleme ? "bitti" : k === ilerleme ? "simdi" : ""}">
                <div class="surec-ikon"><i class="mdi mdi-${k < ilerleme ? "check" : ikon}"></i></div>
                <b>${ad}</b><small>${alt}</small></div>`).join("")}
        </div></div>`;
}

// ---------------------------------------------------------------------
// SİPARİŞ TABLOLARI
// ---------------------------------------------------------------------
function siparisTablolari() {
    return baslik("Sipariş Tabloları", { eylemler: `<input class="kucuk-girdi" placeholder="Tablolarda ara..." oninput="tabloAra('stablo', this.value)">` + dugme("Yeni tablo", { ikon: "plus", tur: "birincil" }) }) +
        tablo("stablo", {
            satirlar: SIPARIS_TABLOLARI, ara: ["ad", "sahip"], sayfalama: false,
            kolonlar: [
                { b: "AD", ciz: r => `<div class="ikili"><i class="mdi mdi-table-large mavi-yazi buyuk-ikon"></i><b>${r.ad}</b></div>` },
                { b: "SAHİBİ", a: "sahip" }, { b: "SON DÜZENLEME", a: "duzenleme" }, { b: "BOYUT", a: "boyut" },
            ],
        });
}

// ---------------------------------------------------------------------
// İŞ PLANLAMA (tam ekran)
// ---------------------------------------------------------------------
const IP = { sekme: "isler", atanmis: false, ara: "" };
function isPlanlama() {
    const bekleyen = IS_PLANLAMA.filter(w => !w.atanmis), planlanan = IS_PLANLAMA.filter(w => w.atanmis);
    const islemSay = l => l.reduce((t, w) => t + w.islemler.length, 0);
    return canliBaslik("İŞ PLANLAMA") + `
        <div class="canli-cubuk">
            <div class="hap-grup">
                <button class="hap ${IP.sekme === "isler" ? "aktif" : ""}" onclick="IP.sekme='isler';sayfayiAc()">İşler</button>
                <button class="hap ${IP.sekme === "tezgahlar" ? "aktif" : ""}" onclick="IP.sekme='tezgahlar';sayfayiAc()">Tezgahlar</button>
            </div>
            <span><b>${OPERASYONLAR.length}</b> iş emri · <b>${TEZGAHLAR.length}</b> tezgah</span>
        </div>
        <div class="canli-icerik dar-icerik">
        ${IP.sekme === "tezgahlar" ? `<div class="tezgah-izgara">${TEZGAHLAR.map(t => `
            <div class="kart tezgah-kutu"><div class="ikili"><span class="nokta ${t.durum}"></span><div><b>${t.ad}</b><small>${t.kod} · ${t.hol}</small></div></div>
            <div class="tezgah-yuk"><b>${t.bekleyen}</b><span>iş bekliyor</span></div></div>`).join("")}</div>` : `
            <div class="hap-grup">
                <button class="hap mor ${!IP.atanmis ? "aktif" : ""}" onclick="IP.atanmis=false;sayfayiAc()">Atama bekleyen <em>${islemSay(bekleyen)}</em></button>
                <button class="hap mor ${IP.atanmis ? "aktif" : ""}" onclick="IP.atanmis=true;sayfayiAc()">Planlanan <em>${islemSay(planlanan)}</em></button>
            </div>
            <div class="arac-cubugu">
                ${aramaKutusu("Sipariş no, iş emri, parça veya müşteri ara", "IP.ara=this.value;isPlanlamaListe()", true)}
                <div class="kart sayac"><b class="mor-yazi">${islemSay(bekleyen)}</b> işlem atama bekliyor</div>
            </div>
            <div id="ipListe">${isPlanlamaListeHtml()}</div>`}
        </div>`;
}
function isPlanlamaListeHtml() {
    const q = IP.ara.toLocaleLowerCase("tr-TR");
    const liste = IS_PLANLAMA.filter(w => w.atanmis === IP.atanmis)
        .filter(w => !q || [w.isEmri, w.parca, w.siparis, w.musteri].join(" ").toLocaleLowerCase("tr-TR").includes(q));
    if (!liste.length) return bosDurum("clipboard-check-outline", "Kayıt yok");
    return liste.map(w => `<div class="kart is-emri">
        <div class="is-emri-ust"><span class="kod-rozet">${w.isEmri} ↗</span><b>${w.parca}</b>
            <span class="sag-bilgi"><code>${w.siparis}</code> ${w.musteri} <em class="cerceve-rozet">${w.islemler.length} işlem</em></span></div>
        ${w.islemler.map(o => `<div class="is-satir">
            <div><b>${o.ad}</b>
                ${!w.atanmis && w.islemler.length > 1 ? `<span class="mor-rozet">bu iş emrinde ${w.islemler.length} işlem atama bekliyor</span>` : ""}
                ${o.sira && !w.atanmis ? `<span class="gri-rozet">sıra uyarısı</span>` : ""}</div>
            <div class="is-hesap"><b>${o.adet} ad</b> × ${o.dk} dk <i class="mdi mdi-pencil-outline"></i> = <b>${o.adet * o.dk} dk</b></div>
            <div class="is-termin"><small>Kalem teslim tarihi:</small> <b class="mono">${o.termin}</b></div>
            <button class="ikon-dugme kucuk" onclick="${henuzYok("Tezgaha atama")}"><i class="mdi mdi-chevron-right"></i></button>
        </div>`).join("")}</div>`).join("");
}
function isPlanlamaListe() { document.getElementById("ipListe").innerHTML = isPlanlamaListeHtml(); }

// ---------------------------------------------------------------------
// OPERASYONLAR
// ---------------------------------------------------------------------
function operasyonlar() {
    const oncelikRenk = { Normal: "mavi", Yüksek: "bakim", Acil: "durdu" };
    return baslik("Operasyonlar", { sayi: OPERASYONLAR.length, eylemler: `
        <select class="secim" onchange="tabloFiltre('ops','op', this.value ? r => r.operasyon.startsWith(this.value) : null)">
            <option value="">Hepsi</option>${["Talaşlı İmalat 3 Eksen", "Talaşlı İmalat 4 Eksen", "Talaşlı İmalat 5 Eksen", "Torna", "Taşlama", "Tel Erozyon", "Tesviye", "Mekanik Montaj"].map(o => `<option>${o}</option>`).join("")}
        </select>` }) + `
        <div class="arac-cubugu">${aramaKutusu("İş emri no, ürün adı, operasyon ara...", "tabloAra('ops', this.value)")}</div>
        ${tablo("ops", {
            satirlar: OPERASYONLAR, ara: ["isEmri", "urunAdi", "operasyon", "urunKodu"],
            kolonlar: [
                { b: "İŞ EMRİ NO", ciz: r => `<span class="mono">${r.isEmri}</span>` },
                { b: "ÜRÜN ADI", ciz: r => `<b>${r.urunAdi || ""}</b>` }, { b: "ÜRÜN KODU", ciz: r => r.urunKodu || "" },
                { b: "PLANLANAN", a: "planlanan", sinif: "sag" }, { b: "TAMAMLANAN", a: "tamamlanan", sinif: "sag" },
                { b: "OPERASYON", ciz: r => `<b>${r.operasyon}</b>` }, { b: "ÜRETİCİ", a: "uretici" },
                { b: "ÖNCELİK", ciz: r => rozet(r.oncelik, oncelikRenk[r.oncelik]) },
            ],
        })}`;
}

// ---------------------------------------------------------------------
// DOSYA YÖNETİMİ
// ---------------------------------------------------------------------
const DOSYA = { klasor: null, liste: false, ara: "" };
function dosyaYonetimi() {
    return baslik("Dosya Yönetimi", { alt: "İş emri dokümanları" }) + `<div class="kart dosya-kart" id="dosyaKart">${dosyaIc()}</div>`;
}
function dosyaIc() {
    const k = DOSYA.klasor != null ? KLASORLER[DOSYA.klasor] : null;
    const q = DOSYA.ara.toLocaleLowerCase("tr-TR");
    const ogeler = k
        ? k.dosyalar.map(d => ({ ad: d, ikon: d.endsWith("pdf") ? "file-pdf-box" : "file-cog-outline", alt: "dosya" }))
        : KLASORLER.map((x, i) => ({ ad: x.ad, ikon: "folder", alt: `${x.dosyalar.length} öğe`, i }));
    const suzulmus = ogeler.filter(o => !q || o.ad.toLocaleLowerCase("tr-TR").includes(q));
    return `<div class="dosya-ust">
            <div class="kirinti-yol"><a onclick="DOSYA.klasor=null;dosyaYenile()"><i class="mdi mdi-home"></i> Ana Dizin</a>${k ? ` <i class="mdi mdi-chevron-right"></i> <b>${k.ad}</b>` : ""}</div>
            ${aramaKutusu("Dosya veya klasör ara...", "DOSYA.ara=this.value;dosyaIzgaraYenile()")}
            <div class="sag-grup">
                <div class="hap-grup kucuk">
                    <button class="hap ${!DOSYA.liste ? "aktif" : ""}" onclick="DOSYA.liste=false;dosyaYenile()"><i class="mdi mdi-view-grid-outline"></i></button>
                    <button class="hap ${DOSYA.liste ? "aktif" : ""}" onclick="DOSYA.liste=true;dosyaYenile()"><i class="mdi mdi-view-list-outline"></i></button>
                </div>
                ${dugme("Yükle", { ikon: "upload" })}
            </div>
        </div>
        <div class="dosya-izgara ${DOSYA.liste ? "liste" : ""}" id="dosyaIzgara">${dosyaIzgaraHtml(suzulmus, !!k)}</div>
        <div class="dosya-alt">${k ? `${k.dosyalar.length} dosya` : `${KLASORLER.length} klasör, 0 dosya`}</div>`;
}
function dosyaIzgaraHtml(ogeler, klasorIcinde) {
    if (!ogeler.length) return bosDurum("folder-open-outline", klasorIcinde ? "Bu klasör boş" : "Sonuç yok");
    return ogeler.map(o => `<div class="dosya-oge" ${o.i != null ? `onclick="DOSYA.klasor=${o.i};DOSYA.ara='';dosyaYenile()"` : `onclick="${henuzYok("Dosya önizleme")}"`}>
        <i class="mdi mdi-${o.ikon}"></i><b>${o.ad}</b><small>${o.alt}</small></div>`).join("");
}
function dosyaYenile() { document.getElementById("dosyaKart").innerHTML = dosyaIc(); }
function dosyaIzgaraYenile() {
    const k = DOSYA.klasor != null ? KLASORLER[DOSYA.klasor] : null, q = DOSYA.ara.toLocaleLowerCase("tr-TR");
    const ogeler = (k ? k.dosyalar.map(d => ({ ad: d, ikon: "file-outline", alt: "dosya" })) : KLASORLER.map((x, i) => ({ ad: x.ad, ikon: "folder", alt: `${x.dosyalar.length} öğe`, i })))
        .filter(o => !q || o.ad.toLocaleLowerCase("tr-TR").includes(q));
    document.getElementById("dosyaIzgara").innerHTML = dosyaIzgaraHtml(ogeler, !!k);
}

// ---------------------------------------------------------------------
// TEZGAHLAR (zaman çizelgesi)
// ---------------------------------------------------------------------
const TZ = { durum: null, hol: null, ara: "", pencere: 6 };
const DURUM_AD = { calisiyor: "Çalışıyor", bosta: "Boşta", bakim: "Bakımda", durdu: "Arızalı" };
function tezgahlar() {
    const say = d => TEZGAHLAR.filter(t => t.durum === d).length;
    return baslik("Tezgahlar", { sayi: TEZGAHLAR.length, eylemler: `<div class="hap-grup kucuk"><button class="hap aktif"><i class="mdi mdi-chart-gantt"></i></button><button class="hap" onclick="${henuzYok("Kart görünümü")}"><i class="mdi mdi-view-agenda-outline"></i></button></div>` + kareDugme("dots-vertical", "Diğer") }) + `
        <div class="kart-satir yedi">
            ${kutuKart("TOPLAM TEZGAH", TEZGAHLAR.length)}${kutuKart("● ÇALIŞIYOR", say("calisiyor"), "var(--yesil)")}
            ${kutuKart("● BOŞTA", say("bosta"), "var(--yazi-soluk)")}${kutuKart("● BAKIMDA", say("bakim"), "var(--turuncu)")}
            ${kutuKart("● ARIZA", say("durdu"), "var(--kirmizi)")}${kutuKart("● ORT. DOLULUK", "%" + (60 + say("calisiyor")), "var(--mor)")}
            ${kutuKart("● GECİKME RİSKİ", TEZGAHLAR.filter(t => t.bekleyen > 70).length, "var(--yesil)")}
        </div>
        <div class="arac-cubugu">
            ${aramaKutusu("Tezgah, iş emri no, operatör veya ürün ara...", "TZ.ara=this.value;tezgahCizelgeYenile()")}
            ${cipler("tz-durum", [{ etiket: "Tümü", sayi: TEZGAHLAR.length }, ...Object.entries(DURUM_AD).map(([d, ad]) => ({ etiket: ad, sayi: say(d), fn: d, renk: { calisiyor: "var(--yesil)", bosta: "var(--yazi-soluk)", bakim: "var(--turuncu)", durdu: "var(--kirmizi)" }[d] }))],
                d => { TZ.durum = d; tezgahCizelgeYenile(); })}
        </div>
        <div class="arac-cubugu"><span class="kucuk-baslik">HOL</span>
            ${cipler("tz-hol", [{ etiket: "Tüm Holler" }, ...HOLLER.filter(h => TEZGAHLAR.some(t => t.hol === h.ad)).map(h => ({ etiket: h.ad, fn: h.ad }))], h => { TZ.hol = h; tezgahCizelgeYenile(); })}
        </div>
        <div class="kart cizelge-kart">
            <div id="cizelge">${tezgahCizelgeHtml()}</div>
            <div class="cizelge-alt"><span class="kucuk-baslik">PENCERE</span>
                <div class="cipler">${[[6, "6sa"], [12, "12sa"], [24, "1g"], [168, "1hf"], [720, "1ay"]].map(([s, ad]) => `<button class="cip mono ${s === TZ.pencere ? "aktif" : ""}" onclick="TZ.pencere=${s};sayfayiAc()">${ad}</button>`).join("")}</div>
                <div class="lejant"><span><i style="background:#C7D2FE"></i>plan</span><span><i style="background:var(--yesil)"></i>çalışıyor</span><span><i style="background:var(--kirmizi)"></i>geciken</span></div>
            </div>
        </div>`;
}
function tezgahCizelgeHtml() {
    const q = TZ.ara.toLocaleLowerCase("tr-TR"), simdi = new Date(), P = TZ.pencere;
    const basla = new Date(simdi); basla.setMinutes(0, 0, 0);
    const konum = saat => ((saat + simdi.getMinutes() / 60) / P) * 100; // saat: şimdiden itibaren
    const tikler = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(basla.getTime() + i * P / 6 * 3600000);
        return P <= 24 ? saatYaz(d) : `${d.getDate()} ${AYLAR[d.getMonth()]}`;
    });
    const liste = TEZGAHLAR.filter(t => (!TZ.durum || t.durum === TZ.durum) && (!TZ.hol || t.hol === TZ.hol)
        && (!q || [t.ad, t.kod, t.model].join(" ").toLocaleLowerCase("tr-TR").includes(q)));
    const holler = [...new Set(liste.map(t => t.hol))];
    const simdiCizgi = `<div class="simdi-cizgi" style="left:${(simdi.getMinutes() / 60) / P * 100}%"></div>`;
    return `<div class="cizelge">
        <div class="cz-satir cz-baslik"><div class="cz-ad">TEZGAH</div><div class="cz-zaman">${tikler.map((t, i) => `<span style="left:${i / 6 * 100}%">${t}</span>`).join("")}${simdiCizgi}</div></div>
        ${holler.map(h => {
            const ht = liste.filter(t => t.hol === h);
            return `<div class="cz-grup"><b>${h}</b> <small>${ht.length} tezgah</small>
                <span class="nokta calisiyor"></span>${ht.filter(t => t.durum === "calisiyor").length} çalışıyor
                <span class="nokta bosta"></span>${ht.filter(t => t.durum !== "calisiyor").length} boşta/duruşta</div>
                ${ht.map(t => `<div class="cz-satir">
                    <div class="cz-ad"><span class="nokta ${t.durum}"></span><div><b>${t.ad}</b><small>${t.kod}</small></div></div>
                    <div class="cz-zaman">${simdiCizgi}${t.isler.length ? t.isler.map(([b, s], k) => {
                        const sol = Math.max(0, konum(b)), sag = Math.min(100, konum(b + s));
                        if (sag <= 0 || sol >= 100) return "";
                        const tur = b < 0 ? "calisiyor" : k === 2 && t.bekleyen > 70 ? "geciken" : "plan";
                        return `<div class="cz-is ${tur}" style="left:${sol}%;width:${sag - sol}%" title="${rsec(OPERASYONLAR).isEmri}">İE-${1000 + t.bekleyen * (k + 1)}</div>`;
                    }).join("") : `<span class="cz-bos">${DURUM_AD[t.durum]}</span>`}</div>
                </div>`).join("")}`;
        }).join("") || bosDurum("magnify-close", "Tezgah bulunamadı")}
    </div>`;
}
function tezgahCizelgeYenile() { document.getElementById("cizelge").innerHTML = tezgahCizelgeHtml(); }

// ---------------------------------------------------------------------
// TEZGAH LOGLARI
// ---------------------------------------------------------------------
function tezgahLoglariSayfa() {
    const enHareketli = [...TEZGAHLAR].sort((a, b) => b.hareket - a.hareket);
    return baslik("Tezgah Logları", { ikon: "file-clock-outline", alt: "Tezgahtaki Akış Tahtası kartlarının oluşturma, taşıma, tezgah değişikliği ve silme geçmişi — kim, ne zaman, nereden nereye",
        eylemler: `<a class="dugme" href="#tezgahlar"><i class="mdi mdi-robot-industrial-outline"></i>Tezgahlar</a>` + kareDugme("refresh", "Yenile", "sayfayiAc()") }) + `
        <div class="kart icerik-kart">
            <span class="kucuk-baslik">TEZGAH</span>
            <select class="secim genis" onchange="tezgahLogCiz(this.value)" id="tlSecim">
                <option value="">Tezgah ara veya seç…</option>${TEZGAHLAR.map(t => `<option value="${t.kod}">${t.kod} — ${t.ad}</option>`).join("")}
            </select>
            <span class="kucuk-baslik">SON 30 GÜNDE HAREKETLİ TEZGAHLAR · <span class="soluk">hızlı geçiş</span></span>
            <div class="cipler kaydir">${enHareketli.map(t => `<button class="cip mono" onclick="document.getElementById('tlSecim').value='${t.kod}';tezgahLogCiz('${t.kod}')">${t.kod}<em>${t.hareket}</em></button>`).join("")}</div>
        </div>
        <div id="tlIcerik">${tezgahLogBos()}</div>`;
}
const tezgahLogBos = () => `<div class="kart">${bosDurum("robot-industrial-outline", "Bir tezgah seçin", "Seçtiğiniz tezgahta hangi kartın ne zaman oluşturulduğunu, hangi tezgahtan gelip nereye taşındığını ve kimin sildiğini adım adım göreceksiniz.")}</div>`;
function tezgahLogCiz(kod) {
    const el = document.getElementById("tlIcerik");
    if (!kod) { el.innerHTML = tezgahLogBos(); return; }
    const renk = { "Kart oluşturuldu": "var(--yesil)", "Kart taşındı": "var(--mavi)", "Tezgah değiştirildi": "var(--mor)", "Kart bölündü": "var(--turuncu)", "Kart silindi": "var(--kirmizi)" };
    el.innerHTML = `<div class="kart icerik-kart"><h3>${kod} hareket geçmişi</h3><div class="zaman-cizgisi">
        ${tezgahLoglari(kod).map(l => `<div class="zc-oge" style="--renk:${renk[l.olay]}">
            <div class="zc-nokta"></div><div><b>${l.olay}</b> <span class="mono soluk">${l.isEmri}</span>${l.detay ? ` <span class="gri-rozet">${l.detay}</span>` : ""}
            <small>${l.tarih} · ${l.kisi}</small></div></div>`).join("")}</div></div>`;
}

// ---------------------------------------------------------------------
// ÜRETİM HOLLERİ (tam ekran)
// ---------------------------------------------------------------------
function uretimHolleri(oge, param = []) {
    // #uretim-holleri/<hol sırası> → o holün iş emirleri (akis.js)
    if (param[0] !== undefined && param[0] !== "") return holDetay(+param[0]);

    const hafta = SIMDI() + 7 * GUN;
    const holSay = i => {
        const l = IS_EMIRLERI.filter(w => w.holIdx === i && w.durum === "aktif");
        return { aktif: l.length, geciken: l.filter(w => woHesap(w).gecikti).length, yakin: l.filter(w => w.teslim && w.teslim > SIMDI() && w.teslim < hafta).length };
    };
    const holKart = (ad, makina, lider, ozel, i) => {
        const s = ozel ? null : holSay(i);
        return `<div class="kart hol-kart ${ozel ? "ozel" : ""}" onclick="${ozel ? henuzYok("Özel proses detayı") : `location.hash='uretim-holleri/${i}'`}">
        <div class="hol-ust"><span class="nokta calisiyor"></span><b>${ad}</b><span class="makina-rozet"><i class="mdi mdi-cog-outline"></i>${makina} makina</span></div>
        ${lider ? `<div class="ikili"><div class="avatar" style="background:${["#14B8A6", "#8B5CF6", "#F97316", "#3B82F6"][ad.length % 4]}">${bas(lider)}</div><div><b>${lider}</b><small class="kucuk-baslik">HOL LİDERİ</small></div></div>` : ""}
        <div class="hol-sayilar">${[["AKTİF İŞ EMRİ", s ? s.aktif : "—"], ["GECİKEN", s ? s.geciken : "—"], ["7 GÜN İÇİNDE", s ? s.yakin : "—"]].map(([e, d]) => `<div><b>${d}</b><small>${e}</small></div>`).join("")}<i class="mdi mdi-arrow-right"></i></div>
    </div>`;
    };
    const ozel = ["Helicoil", "Kaplama", "Lazer Markalama", "Markalama", "Mekanik Montaj", "Pim Çakma", "Tesviye", "Tamamlanan Özel Prosesler"];
    const tum = HOLLER.map((_, i) => holSay(i)), top = k => tum.reduce((t, s) => t + s[k], 0);
    const capraz = IS_EMIRLERI.filter(w => w.durum === "aktif" && w.adimlar.some(a => a.hol != null && a.hol >= 0 && a.hol !== w.holIdx)).length;
    return canliBaslik("ÜRETİM HOLLERİ") + `
        <div class="canli-cubuk serit">${[["TOPLAM AKTİF", top("aktif")], ["GECİKEN", top("geciken")], ["7 GÜN İÇİNDE", top("yakin")], ["ÇAPRAZ İŞ EMRİ", capraz], ["TOPLAM MAKİNA", TEZGAHLAR.length]].map(([e, d], i) => `<span class="${i === 4 ? "koyu" : ""}"><b>${d}</b> ${e}</span>`).join("")}</div>
        <div class="canli-icerik dar-icerik">
            <div class="bolum-baslik cizgili">ÜRETİM HOLLERİ <span>·${HOLLER.length}</span></div>
            <div class="hol-izgara">${HOLLER.map((h, i) => holKart(h.ad, TEZGAHLAR.filter(t => t.hol === h.ad).length, h.lider, false, i)).join("")}</div>
            <div class="bolum-baslik cizgili mor">ÖZEL PROSES <span>·${ozel.length}</span></div>
            <div class="hol-izgara">${ozel.map(o => holKart(o, 0, null, true)).join("")}</div>
            <div class="bolum-baslik cizgili">DIŞ ÜRETİM <span>·1</span></div>
            <div class="hol-izgara">${holKart("Dış Üretim", 0, null, true)}</div>
        </div>`;
}

// ---------------------------------------------------------------------
// FİRMA LİSTELERİ: Üst Yükleniciler, Alt Yükleniciler, Hammadde Tedarikçileri
// ---------------------------------------------------------------------
const musteriOnaySecimi = id => `<select class="secim" onchange="tabloFiltre('${id}','onay', this.value ? () => false : null)">
    <option value="">Müşteri onayı: tümü</option>${MUSTERILER.filter(m => m.kod !== "ENG").map(m => `<option>${m.kod} onaylı (0)</option>`).join("")}</select>`;

function ustYukleniciler() {
    return baslik("Üst Yükleniciler", { sayi: UST_YUKLENICILER.length, eylemler: dugme("Yeni Firma", { ikon: "plus", tur: "birincil" }) }) +
        `<div class="arac-cubugu">${aramaKutusu("Firma adı, kod, yetkili ara...", "tabloAra('ust', this.value)")}</div>` +
        tablo("ust", {
            satirlar: UST_YUKLENICILER, ara: ["kod", "ad", "yetkili"], sayfalama: false,
            kolonlar: [{ b: "KOD", a: "kod" }, { b: "FİRMA ADI", ciz: r => `<b>${r.ad}</b>` }, { b: "YETKİLİ", a: "yetkili" },
                { b: "TELEFON", a: "telefon" }, { b: "E-POSTA", a: "eposta" }, { b: "TOPLAM SİPARİŞ", ciz: r => `<b>${r.toplamSiparis}</b>` },
                { b: "DURUM", ciz: r => durumRozet(r.durum) }],
        });
}
function altYukleniciler() {
    return baslik("Alt Yükleniciler", { sayi: ALT_YUKLENICILER.length, eylemler: dugme("Yeni Alt Yüklenici", { ikon: "plus", tur: "birincil" }) }) +
        `<div class="arac-cubugu">${aramaKutusu("Firma adı, kod, yetenek ara...", "tabloAra('alt', this.value)")}${musteriOnaySecimi("alt")}</div>` +
        tablo("alt", {
            satirlar: ALT_YUKLENICILER.map(r => ({ ...r, yetenekMetin: r.yetenekler.join(" ") })), ara: ["kod", "ad", "yetenekMetin"],
            kolonlar: [{ b: "KOD", a: "kod" }, { b: "FİRMA ADI", ciz: r => `<b>${r.ad}</b>` }, { b: "YETKİLİ", a: "yetkili" }, { b: "TELEFON", a: "telefon" },
                { b: "YETENEKLER", ciz: r => `<div class="etiket-sarici">${r.yetenekler.slice(0, 3).map(y => rozet(y, "mavi")).join("")}${r.yetenekler.length > 3 ? `<small class="soluk">+${r.yetenekler.length - 3} daha</small>` : ""}</div>` },
                { b: "MÜŞTERİ ONAYI", a: "onay" }, { b: "DURUM", ciz: r => durumRozet(r.durum) },
                { b: "İŞLEMLER", ciz: () => `<button class="ikon-dugme kucuk" onclick="${henuzYok("Düzenle")}"><i class="mdi mdi-pencil-outline"></i></button>` }],
        });
}
function hammaddeTedarikcileri() {
    return baslik("Hammadde Tedarikçileri", { sayi: TEDARIKCILER.length, eylemler: dugme("Yeni Tedarikçi", { ikon: "plus", tur: "birincil" }) }) +
        `<div class="arac-cubugu">${aramaKutusu("Firma adı, kod, yetkili ara...", "tabloAra('ted', this.value)")}${musteriOnaySecimi("ted")}</div>` +
        tablo("ted", {
            satirlar: TEDARIKCILER, ara: ["kod", "ad"], sayfalama: false,
            kolonlar: [{ b: "KOD", a: "kod" }, { b: "FİRMA ADI", ciz: r => `<b>${r.ad}</b>` }, { b: "YETKİLİ", a: "yetkili" }, { b: "TELEFON", a: "telefon" },
                { b: "E-POSTA", a: "eposta" }, { b: "MÜŞTERİ ONAYI", a: "onay" }, { b: "DURUM", ciz: r => durumRozet(r.durum) }],
        });
}

// ---------------------------------------------------------------------
// PERSONEL & DEPARTMANLAR
// ---------------------------------------------------------------------
function personel() {
    return baslik("Kullanıcı Yönetimi", { sayi: PERSONEL.length, eylemler: dugme("Yeni Kullanıcı", { ikon: "account-plus-outline", tur: "birincil" }) }) +
        `<div class="arac-cubugu">${aramaKutusu("Kullanıcı adı, isim, rol ara...", "tabloAra('per', this.value)")}
         <select class="secim" onchange="tabloFiltre('per','dep', this.value ? r => r.departman === this.value : null)"><option value="">Departman: tümü</option>${DEPARTMANLAR.map(d => `<option>${d.ad}</option>`).join("")}</select></div>` +
        tablo("per", {
            satirlar: PERSONEL, ara: ["kullanici", "ad", "rol"],
            kolonlar: [{ b: "KULLANICI ADI", ciz: r => `<div class="ikili"><div class="avatar mini">${r.ad[0]}</div>${r.kullanici}</div>` },
                { b: "AD SOYAD", ciz: r => `<b>${r.ad}</b>` }, { b: "ROL", a: "rol" }, { b: "DEPARTMAN", a: "departman" },
                { b: "VARDİYA", ciz: r => r.vardiya === "—" ? "—" : rozet(r.vardiya, "mavi") }, { b: "DURUM", ciz: r => durumRozet(r.durum) },
                { b: "İŞLEMLER", ciz: () => `<button class="ikon-dugme kucuk" onclick="${henuzYok("Kullanıcı düzenle")}"><i class="mdi mdi-pencil-outline"></i></button>` }],
        });
}
function departmanlar() {
    return baslik("Departmanlar", { sayi: DEPARTMANLAR.length, eylemler: dugme("Yeni Departman", { ikon: "plus", tur: "birincil" }) }) +
        `<div class="arac-cubugu">${aramaKutusu("Departman adı, kod ara...", "tabloAra('dep', this.value)")}</div>` +
        tablo("dep", {
            satirlar: DEPARTMANLAR, ara: ["kod", "ad"], sayfalama: false,
            kolonlar: [{ b: "KOD", a: "kod" }, { b: "DEPARTMAN ADI", ciz: r => `<b>${r.ad}</b>` }, { b: "AÇIKLAMA", a: "aciklama" },
                { b: "KULLANICI", ciz: r => `<b>${r.kullanici}</b>` }, { b: "DURUM", ciz: r => durumRozet(r.durum) }],
        });
}

// ---------------------------------------------------------------------
// HAMMADDE & STOK
// ---------------------------------------------------------------------
const STK = { tur: null, liste: false, ara: "" };
function hammaddeStok() {
    return baslik("Hammadde Stokları", { alt: `GKK onayı ile gelen tüm hammaddeler ve mastarlar (${STOKLAR.length} adet)`,
        eylemler: dugme("Yeni Mastar", { ikon: "plus", tur: "yesil" }) + dugme("Yeni Hammadde", { ikon: "plus", tur: "mor" }) }) + `
        <div class="arac-cubugu">
            ${aramaKutusu("Arama", "STK.ara=this.value;stokYenile()")}
            ${cipler("stk", [{ etiket: "Tümü", sayi: STOKLAR.length }, { etiket: "Hammadde", sayi: STOKLAR.filter(s => s.tur === "Hammadde").length, fn: "Hammadde", renk: "var(--turuncu)" }, { etiket: "Mastar", sayi: STOKLAR.filter(s => s.tur === "Mastar").length, fn: "Mastar", renk: "var(--mavi)" }], t => { STK.tur = t; stokYenile(); })}
            <div class="hap-grup kucuk sag-it">
                <button class="hap ${!STK.liste ? "aktif" : ""}" onclick="STK.liste=false;sayfayiAc()"><i class="mdi mdi-view-grid-outline"></i></button>
                <button class="hap ${STK.liste ? "aktif" : ""}" onclick="STK.liste=true;sayfayiAc()"><i class="mdi mdi-view-list-outline"></i></button>
            </div>
        </div>
        <div id="stokListe" class="stok-liste ${STK.liste ? "tek" : ""}">${stokHtml()}</div>`;
}
function stokHtml() {
    const q = STK.ara.toLocaleLowerCase("tr-TR");
    const l = STOKLAR.filter(s => (!STK.tur || s.tur === STK.tur) && (!q || [s.ad, s.kod, s.tedarikci, s.isEmri].join(" ").toLocaleLowerCase("tr-TR").includes(q)));
    if (!l.length) return bosDurum("package-variant", "Stok kaydı bulunamadı");
    return l.map(s => `<div class="kart stok-kart ${s.tur === "Mastar" ? "mastar" : ""}">
        <div class="stok-ust"><div><b class="mavi-yazi buyuk">${s.ad}</b><small>${s.kod}</small></div><small class="soluk">${s.tarih}</small></div>
        <div class="stok-sayilar"><span><i style="background:var(--yesil)"></i>Gelen: <b class="yesil-yazi">${s.gelen}</b></span>
            <span><i style="background:var(--mavi)"></i>Kullanılan: <b class="mavi-yazi">${s.kullanilan}</b></span>
            <span><i style="background:var(--kirmizi)"></i>Fire: <b class="kirmizi-yazi">${s.fire}</b></span><span>Kalan: <b>${s.kalan}</b></span></div>
        <div class="stok-bilgi">${s.siparis ? `<div><small>SİPARİŞ NO</small><b>${s.siparis}</b></div>` : ""}
            <div><small>TEDARİKÇİ</small><b>${s.tedarikci}</b></div><div><small>İŞ EMRİ</small><b>${s.isEmri}</b></div></div>
        <div class="stok-alt"><span><i class="mdi mdi-ruler"></i> ÖLÇÜLER: <b>${s.olcu}</b></span>
            <span class="barkod">${s.barkod}</span><b class="mavi-yazi">${s.kalan} STOKTA</b></div>
    </div>`).join("");
}
function stokYenile() { document.getElementById("stokListe").innerHTML = stokHtml(); }

// ---------------------------------------------------------------------
// SATIN ALMA
// ---------------------------------------------------------------------
function satinAlma() {
    const sayD = d => SATIN_ALMA.filter(s => s.durum === d).length;
    const durumSinif = { "ONAYLANDI": "aktif", "SİPARİŞ VERİLDİ": "aktif", "TEKLİF BEKLİYOR": "bakim", "ONAY BEKLİYOR": "taslak", "REDDEDİLDİ": "durdu" };
    return baslik("Satın Alma Talepleri", { alt: "Malzeme ve hizmet alım talepleri", eylemler: dugme("Yeni Talep", { ikon: "plus", tur: "birincil" }) }) + `
        <div class="kart-satir dort">
            ${noktaKart(sayD("TEKLİF BEKLİYOR"), "Bekliyor", "var(--turuncu)")}${noktaKart(sayD("ONAY BEKLİYOR"), "Onay Bekliyor", "var(--mor)")}
            ${noktaKart(sayD("ONAYLANDI") + sayD("SİPARİŞ VERİLDİ"), "Onaylandı", "var(--yesil)")}${noktaKart(sayD("REDDEDİLDİ"), "Reddedildi", "var(--kirmizi)")}
        </div>
        <div class="arac-cubugu"><span class="kucuk-baslik">AŞAMA</span>
            ${cipler("sa-asama", [{ etiket: "Tümü", sayi: SATIN_ALMA.length }, ...ASAMALAR.map(a => ({ etiket: a, sayi: SATIN_ALMA.filter(s => s.asama === a).length, fn: r => r.asama === a }))], fn => tabloFiltre("sa", "asama", fn))}</div>
        <div class="arac-cubugu"><span class="kucuk-baslik">TALEP TİPİ</span>
            ${cipler("sa-tip", [{ etiket: "Tümü", sayi: SATIN_ALMA.length }, ...["Hammadde", "Mastar", "Sarf Malzeme", "Hazır Ürün"].map(t => ({ etiket: t, sayi: SATIN_ALMA.filter(s => s.tip === t).length, fn: r => r.tip === t }))], fn => tabloFiltre("sa", "tip", fn))}</div>
        <div class="arac-cubugu">
            ${aramaKutusu("Talep no, sipariş, iş emri, parça no veya kişi ara...", "tabloAra('sa', this.value)", true)}
            ${dugme("Filtreler", { ikon: "filter-variant" })}${dugme(`Toplu işlem <em class="sayi-rozet">${sayD("TEKLİF BEKLİYOR")}</em>`, { ikon: "checkbox-multiple-marked-outline", onclick: henuzYok("Toplu işlem") })}${dugme("Dışa aktar", { ikon: "microsoft-excel" })}
            <select class="secim" onchange="tabloSirala('sa', {eski:(a,b)=>a.tarih.localeCompare(b.tarih), tutar:(a,b)=>(b.tutar||0)-(a.tutar||0), oncelik:(a,b)=>['Acil','Yüksek','Normal','Düşük'].indexOf(a.oncelik)-['Acil','Yüksek','Normal','Düşük'].indexOf(b.oncelik)}[this.value] || null)">
                <option value="">Sırala: En yeni</option><option value="eski">En eski</option><option value="tutar">Tutar (yüksek önce)</option><option value="oncelik">Öncelik (acil önce)</option>
            </select>
        </div>
        ${tablo("sa", {
            satirlar: SATIN_ALMA, ara: ["no", "siparis", "kaynak", "parca", "talepEden"], secim: true,
            kolonlar: [
                { b: "TALEP NO", ciz: r => `<b class="mavi-yazi">${r.no}</b><br>${rozet(r.teklif, r.teklif === "Teklif onaylı" ? "aktif" : "")}` },
                { b: "TALEP TİPİ", ciz: r => rozet(r.tip.toLocaleUpperCase("tr-TR"), "mavi") },
                { b: "KAYNAK", ciz: r => `<b>${r.kaynak}</b>${r.kaynak !== "Manuel" ? "<small>Otomatik</small>" : ""}` },
                { b: "PARÇA / SİPARİŞ", ciz: r => `<b>${r.parca}</b><small>Sipariş ${r.siparis}</small>` },
                { b: "TALEP EDEN", a: "talepEden" }, { b: "ÖNCELİK", a: "oncelik" },
                { b: "DURUM", ciz: r => `${rozet(r.durum, durumSinif[r.durum])}${r.tutar ? `<small>$${sayi(r.tutar)},00 KDV hariç</small>` : ""}` },
                { b: "SİPARİŞ DURUMU", ciz: r => r.siparisDurumu === "—" ? "—" : `<b class="yesil-yazi kucuk-yazi"><i class="mdi mdi-check-circle"></i> ${r.siparisDurumu}</b><small>GKK onayladı</small>` },
                { b: "TARİH", ciz: r => `<small class="normal">${r.tarih}</small>` },
                { b: "", sinif: "dar", ciz: () => `<button class="ikon-dugme kucuk" onclick="${henuzYok("Talep menüsü")}"><i class="mdi mdi-dots-vertical"></i></button>` },
            ],
        })}`;
}

// ---------------------------------------------------------------------
// GİRİŞ KALİTE KONTROL
// ---------------------------------------------------------------------
function girisKalite() {
    const t = [...GIRIS_KALITE.hammadde, ...GIRIS_KALITE.altYuklenici, ...GIRIS_KALITE.sarf];
    const bekleyen = t.filter(x => x.durum === "BEKLİYOR").length;
    const kolon = (ikon, renk, ad, alt, liste, bosYazi) => `<div class="kart gkk-kolon">
        <div class="ikili"><div class="bilgi-ikon" style="background:${renk}1A;color:${renk}"><i class="mdi mdi-${ikon}"></i></div><div><b>${ad}</b><small>${alt}</small></div><em class="sayac-rozet">${liste.length}</em></div>
        ${aramaKutusu("İş emri, parça, talep no veya tedarikçi ara...", "listeAra(this, '.gkk-kolon')")}
        <div class="gkk-liste">${liste.length ? liste.map(x => `<div class="gkk-oge" data-ara="${x.no} ${x.firma}" onclick="${henuzYok("Giriş kontrol formu")}">
            <div class="ikili arasi"><b>${x.no.slice(0, -4)}<span class="mavi-yazi">${x.no.slice(-4)}</span></b>${rozet(x.durum, x.durum === "BEKLİYOR" ? "bakim" : "aktif")}</div>
            <small>${x.firma}</small>${x.lot ? `<span class="mavi-rozet"><i class="mdi mdi-package-variant"></i> ${x.lot} · TERMİN ${x.tarih}</span>` : ""}
            <div class="ikili arasi soluk"><small><i class="mdi mdi-file-document-outline"></i> ${x.kalem} kalem · <i class="mdi mdi-calendar"></i> ${x.tarih}</small><i class="mdi mdi-chevron-right"></i></div>
        </div>`).join("") : bosDurum("check-circle-outline", "", bosYazi)}</div></div>`;
    return baslik("Giriş Kalite Kontrol", { alt: "Gelen malzemelerin kalite kontrolü", eylemler: dugme("Yenile", { ikon: "refresh", onclick: "sayfayiAc();bildir('Liste yenilendi','basari')" }) }) + `
        <div class="kart-satir uc">
            ${seritKart("Bekleyen", bekleyen, "Kontrol bekliyor", "var(--turuncu)")}
            ${seritKart("Toplam Giriş", t.length, `Kayıt · ${t.reduce((a, x) => a + x.kalem, 0)} kalem`, "var(--mavi)")}
            ${seritKart("Tamamlanan", t.length - bekleyen, "Kontrol tamamlandı", "var(--yesil)")}
        </div>
        <div class="gkk-izgara">
            ${kolon("package-variant-closed", "#0071E3", "Hammadde", "Sipariş ile ilişkili", GIRIS_KALITE.hammadde, "")}
            ${kolon("account-group-outline", "#A855F7", "Alt Yüklenici", "Alt Yüklenici işlem dönüşü", GIRIS_KALITE.altYuklenici, "Alt yükleniciden beklenen yok")}
            ${kolon("cog-outline", "#F59E0B", "Sarf Malzeme", "Manuel satın almalar · hazır ürün", GIRIS_KALITE.sarf, "Sarf malzeme / hazır ürün satın alması yok")}
        </div>`;
}

// ---------------------------------------------------------------------
// SEVKİYAT
// ---------------------------------------------------------------------
function sevkiyat() {
    const say = d => SEVKIYATLAR.filter(s => s.durum === d).length;
    const durumSinif = { "TALEP": "bakim", "HAZIRLANIYOR": "mavi", "YOLDA": "taslak", "TESLİM EDİLDİ": "aktif" };
    const sekme = (h, ikon, ad, ilk) => `<button class="${ilk ? "aktif" : ""}" data-sekme-dugme="sev" onclick="sekmeSec(this,'sev','${h}')"><i class="mdi mdi-${ikon}"></i>${ad}</button>`;
    return baslik("Sevkiyat Yönetimi", { alt: "Müşteri sevkiyatları ve teslimat yönetimi", eylemler: dugme("Yeni Sevkiyat", { ikon: "plus", tur: "birincil" }) }) + `
        <div class="bolumlu-sekme buyuk">
            ${sekme("liste", "truck-outline", `Sevkiyatlar (${SEVKIYATLAR.length})`, true)}
            ${sekme("hazir", "package-variant-closed-check", `Sevke Hazır (${SEVKE_HAZIR.length})`)}
            ${sekme("alt", "account-hard-hat-outline", `Alt Yüklenici (${ALT_YUKLENICI_SEVK.length})`)}
        </div>
        <div data-sekme="sev" data-hedef="liste">
            <div class="arac-cubugu form-satir">
                <label class="etiketli genis"><span>Ara</span>${aramaKutusu("Sevkiyat no, sipariş, takip no ile arama...", "tabloAra('sev', this.value)", true)}</label>
                <label class="etiketli"><span>Durum Filtresi</span><select class="secim" onchange="tabloFiltre('sev','d', this.value ? r => r.durum === this.value : null)">
                    <option value="">Tümü</option>${["TALEP", "HAZIRLANIYOR", "PAKETLENDİ", "YOLDA", "TESLİM EDİLDİ", "İPTAL"].map(d => `<option>${d}</option>`).join("")}</select></label>
            </div>
            <div class="kart-satir dort">
                ${noktaKart(SEVKIYATLAR.length, "Toplam", "var(--mavi)")}${noktaKart(say("HAZIRLANIYOR"), "Hazırlanıyor", "var(--turuncu)")}
                ${noktaKart(say("YOLDA"), "Yolda", "var(--mavi)")}${noktaKart(say("TESLİM EDİLDİ"), "Teslim Edildi", "var(--yesil)")}
            </div>
            ${tablo("sev", {
                satirlar: SEVKIYATLAR, ara: ["no", "siparis", "musteri"], boyut: 10,
                kolonlar: [{ b: "SEVKİYAT NO", ciz: r => `<b class="mavi-yazi">${r.no}</b>` }, { b: "SİPARİŞ", ciz: r => `<b>${r.siparis}</b>` },
                    { b: "MÜŞTERİ", a: "musteri" }, { b: "DURUM", ciz: r => rozet(r.durum, durumSinif[r.durum]) }, { b: "PLANLANAN TESLİM", a: "teslim" },
                    { b: "MİKTAR", sinif: "orta", ciz: r => `<b>${r.miktar}</b><small>${r.kalem} kalem</small>` }, { b: "TAŞIYICI", a: "tasiyici" },
                    { b: "İŞLEMLER", sinif: "sag", ciz: r => `<button class="dugme kucuk birincil kare" onclick="${henuzYok("Sevkiyat detayı")}">Detay</button>${r.durum === "TALEP" ? ` <button class="dugme kucuk yesil kare" onclick="${henuzYok("Sevkiyat onayı")}">Onayla</button>` : ""}` }],
            })}
        </div>
        <div data-sekme="sev" data-hedef="hazir" hidden>${tablo("hazir", {
            satirlar: SEVKE_HAZIR, ara: ["siparis", "musteri", "parca"], boyut: 10,
            kolonlar: [{ b: "SİPARİŞ", ciz: r => `<b>${r.siparis}</b>` }, { b: "MÜŞTERİ", a: "musteri" }, { b: "PARÇA", a: "parca" },
                { b: "ADET", a: "adet", sinif: "sag" }, { b: "KALİTE ONAYI", a: "kkTarihi" },
                { b: "", sinif: "sag", ciz: () => `<button class="dugme kucuk birincil kare" onclick="${henuzYok("Sevkiyat oluştur")}">Sevkiyat oluştur</button>` }],
        })}</div>
        <div data-sekme="sev" data-hedef="alt" hidden>${tablo("altsev", {
            satirlar: ALT_YUKLENICI_SEVK, ara: ["isEmri", "firma"], boyut: 10,
            kolonlar: [{ b: "İŞ EMRİ", ciz: r => `<span class="mono">${r.isEmri}</span>` }, { b: "ALT YÜKLENİCİ", ciz: r => `<b>${r.firma}</b>` },
                { b: "İŞLEM", ciz: r => rozet(r.islem, "mavi") }, { b: "ADET", a: "adet", sinif: "sag" },
                { b: "DURUM", ciz: r => rozet(r.durum, r.durum === "Geri geldi" ? "aktif" : "bakim") }],
        })}</div>`;
}

// ---------------------------------------------------------------------
// AKTİVİTE LOGLARI
// ---------------------------------------------------------------------
function aktiviteLoglari() {
    const basarili = AKTIVITELER.filter(a => a.durum === "Başarılı").length;
    return baslik("Sistem Aktiviteleri", { alt: "Tüm kullanıcı işlemlerini takip edin", eylemler: `
        <div class="hap-grup kucuk">
            <button class="hap aktif" data-sekme-dugme="akt" onclick="sekmeSec(this,'akt','tablo')"><i class="mdi mdi-table"></i> Tablo</button>
            <button class="hap" data-sekme-dugme="akt" onclick="sekmeSec(this,'akt','zaman')"><i class="mdi mdi-timeline-text-outline"></i> Timeline</button>
        </div>` + dugme("Filtrele", { ikon: "filter-outline" }) + dugme("Yenile", { ikon: "refresh", tur: "birincil", onclick: "sayfayiAc()" }) }) + `
        <div class="kart-satir dort">
            ${ikonKart("format-list-bulleted", sayi(AKTIVITELER.length), "Toplam İşlem", "#6366F1")}
            ${ikonKart("check-circle", sayi(basarili), "Başarılı", "#22C55E")}
            ${ikonKart("alert-circle", AKTIVITELER.length - basarili, "Başarısız", "#DC2626")}
            ${ikonKart("calendar-week", sayi(AKTIVITELER.length), "Son 7 Gün", "#0071E3")}
        </div>
        <div data-sekme="akt" data-hedef="tablo">${tablo("akt", {
            satirlar: AKTIVITELER, ara: ["kullanici", "modul", "islem"],
            kolonlar: [{ b: "TARİH / SAAT", ciz: r => `<small class="normal">${r.tarih}</small>` }, { b: "KULLANICI", ciz: r => `<b>${r.kullanici}</b>` },
                { b: "MODÜL", ciz: r => `<span class="gri-rozet">${r.modul}</span>` },
                { b: "YAPILAN İŞLEM", ciz: r => `${r.islem}${r.sayfa ? `<br><span class="mavi-rozet">Sayfa</span><small>${r.modul}<br>${r.yol}</small>` : ""}` },
                { b: "TÜR", ciz: r => r.tur === "Görüntüleme" ? `<span class="mavi-yazi kucuk-yazi"><i class="mdi mdi-eye"></i> Görüntüleme</span>` : `<span class="turuncu-yazi kucuk-yazi"><i class="mdi mdi-pencil"></i> Güncelleme</span>` },
                { b: "DURUM", ciz: r => rozet(r.durum, r.durum === "Başarılı" ? "aktif" : "durdu") }, { b: "SÜRE", a: "sure" },
                { b: "DETAY", sinif: "orta", ciz: () => `<button class="ikon-dugme kucuk mavi-zemin" onclick="${henuzYok("Aktivite detayı")}"><i class="mdi mdi-eye"></i></button>` }],
        })}</div>
        <div data-sekme="akt" data-hedef="zaman" hidden><div class="kart icerik-kart"><div class="zaman-cizgisi">
            ${AKTIVITELER.slice(0, 40).map(a => `<div class="zc-oge" style="--renk:${a.tur === "Görüntüleme" ? "var(--mavi)" : "var(--turuncu)"}"><div class="zc-nokta"></div>
                <div><b>${a.kullanici}</b> · ${a.islem}<small>${a.tarih} · ${a.modul}</small></div></div>`).join("")}
        </div></div></div>`;
}

// ---------------------------------------------------------------------
// OPERASYON TANIMLARI
// ---------------------------------------------------------------------
function operasyonTanimlari() {
    const sayT = t => OPERASYON_TANIMLARI.filter(o => o.tip === t).length;
    return baslik("Operasyon Tanımları", { sayi: OPERASYON_TANIMLARI.length, eylemler: dugme("Yeni Operasyon", { ikon: "plus", tur: "birincil" }) }) + `
        <div class="arac-cubugu">${aramaKutusu("Operasyon ara...", "tabloAra('opt', this.value)")}
            ${cipler("opt", [{ etiket: "Tümü", sayi: OPERASYON_TANIMLARI.length }, { etiket: "Üretim", sayi: sayT("Üretim"), fn: r => r.tip === "Üretim" }, { etiket: "Kalite Kontrol", sayi: sayT("Kalite Kontrol"), fn: r => r.tip === "Kalite Kontrol" }], fn => tabloFiltre("opt", "tip", fn))}</div>
        ${tablo("opt", {
            satirlar: OPERASYON_TANIMLARI, ara: ["kod", "ad", "kategori"], boyut: 50,
            kolonlar: [{ b: "KOD", ciz: r => `<span class="mono">${r.kod}</span>` }, { b: "OPERASYON ADI", ciz: r => `<b>${r.ad}</b>` },
                { b: "KATEGORİ", ciz: r => rozet(r.kategori, "mavi") }, { b: "SÜRE", a: "sure" },
                { b: "TİP", ciz: r => `<span class="ikili"><span class="nokta" style="background:${r.tip === "Üretim" ? "var(--mavi)" : "var(--mor)"}"></span>${r.tip}</span>` },
                { b: "DURUM", ciz: r => durumRozet(r.durum) }],
        })}`;
}

// =====================================================================
// SAYFA KAYDI
// =====================================================================
Object.assign(SAYFALAR, {
    "siparisler": siparisler,
    "siparis-takip": siparisTakip,
    "siparis-tablolari": siparisTablolari,
    "is-planlama": isPlanlama,
    "operasyonlar": operasyonlar,
    "dosya-yonetimi": dosyaYonetimi,
    "tezgahlar": tezgahlar,
    "tezgah-loglari": tezgahLoglariSayfa,
    "uretim-holleri": uretimHolleri,
    "ust-yukleniciler": ustYukleniciler,
    "alt-yukleniciler": altYukleniciler,
    "personel": personel,
    "departmanlar": departmanlar,
    "hammadde-stok": hammaddeStok,
    "satin-alma": satinAlma,
    "hammadde-tedarikcileri": hammaddeTedarikcileri,
    "giris-kalite": girisKalite,
    "sevkiyat": sevkiyat,
    "aktivite-loglari": aktiviteLoglari,
    "operasyon-tanimlari": operasyonTanimlari,
});
// Bu sayfalar kendi koyu başlıklarıyla tam ekran açılır
Object.assign(TAM_EKRAN, { "is-planlama": true, "uretim-holleri": true });
