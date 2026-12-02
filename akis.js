// =====================================================================
// HOL DETAYI (#uretim-holleri/<hol>), AKIŞ TAHTASI (#akis-tahtasi/<iş emri>)
// ve ÜRETİM KALİTE KONTROL (#uretim-kalite) ekranları.
// Veri ve kurallar akis-veri.js içindedir; bu dosya sadece çizer ve bağlar.
// =====================================================================

// ---- Ortak pencere (modal) ----
function modalAc(html, genis = false) {
    modalKapat();
    const el = document.createElement("div");
    el.className = "modal-perde"; el.id = "modal";
    el.innerHTML = `<div class="modal ${genis ? "genis" : ""}" onclick="event.stopPropagation()">${html}</div>`;
    el.onclick = modalKapat;
    document.body.appendChild(el);
}
function modalKapat() { document.getElementById("modal")?.remove(); }
document.addEventListener("keydown", e => { if (e.key === "Escape") modalKapat(); });
const modalUst = (baslikYazi, alt) => `<div class="modal-ust"><div><h3>${baslikYazi}</h3>${alt ? `<small>${alt}</small>` : ""}</div><button class="ikon-dugme" onclick="modalKapat()"><i class="mdi mdi-close"></i></button></div>`;

// ---- Geçişler ----
// Genel işlemler anında uygulanır (kısa bir parlama ile). Sadece kaliteden TESLİM ALINAN kartta
// operasyondaki fişin sağ üstünde "Teslim alındı · 3 → 2 → 1" sayacı çıkar (Ara Kalite'de sayım yok), sonra kart
// operasyona geçer; sayım bitince "Teslim alındı" yazısı kalmaz.
let GECIS = null;
const hareketAz = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function gecisiBitir() { if (GECIS) { clearTimeout(GECIS.zaman); clearInterval(GECIS.tik); GECIS = null; akisYenile(); } }
function akisGecis(woId, kartId, etiket, geldiId = kartId) {
    modalKapat();
    if (!document.getElementById("akis")) return akisSonrasi(woId);
    gecisiBitir();
    akisYenile();
    geldiIsaretle(geldiId);
}
function teslimGecis(woId, kartId) {
    modalKapat();
    if (!document.getElementById("akis")) return akisSonrasi(woId);
    gecisiBitir();
    const eskiler = [...document.querySelectorAll(`[data-kid="${kartId}"]`)];
    if (!eskiler.length || hareketAz()) { akisYenile(); return geldiIsaretle(kartId); }
    eskiler.forEach(e => e.querySelectorAll("button").forEach(b => b.disabled = true));
    const operasyondaki = eskiler.filter(e => !e.closest(".sutun.tur-kalite"));      // sayım sadece operasyondaki fişte
    if (!operasyondaki.length) { akisYenile(); return geldiIsaretle(kartId); }
    // Sayaç ve çerçeve rengi kalite sonucuna göre: onay yeşil, yeniden işlem turuncu, hurda kırmızı
    const sonuc = kartBul(woBul(woId), kartId)?.kaliteSonuc;
    const renk = { "Onaylandı": "#22C55E", "Yeniden işlem": "#F59E0B", "Hurda": "#DC2626" }[sonuc] || "#22C55E";
    operasyondaki.forEach(e => {
        e.classList.add("teslim-ediliyor"); e.style.setProperty("--teslim", renk);
        const s = document.createElement("span"); s.className = "teslim-sayac"; s.textContent = "Teslim alındı · 3"; e.appendChild(s);
    });
    let kalan = 3;
    const tik = setInterval(() => {
        kalan--;
        if (kalan > 0) document.querySelectorAll(".teslim-sayac").forEach(x => { x.textContent = `Teslim alındı · ${kalan}`; x.classList.remove("tik"); void x.offsetWidth; x.classList.add("tik"); });
    }, 1000);
    GECIS = { tik, zaman: setTimeout(() => { clearInterval(tik); GECIS = null; akisYenile(); geldiIsaretle(kartId); }, 3000) };
}
function geldiIsaretle(id) {
    document.querySelectorAll(`[data-kid="${id}"]`).forEach(e => {
        e.classList.add("geldi");
        e.scrollIntoView?.({ block: "nearest", inline: "nearest" });
        setTimeout(() => e.classList.remove("geldi"), 1800);
    });
}

// Kart işlemlerinden sonra açık ekranları tazeler
function akisSonrasi(woId, kartIdAc) {
    if (document.getElementById("akis")) akisYenile();
    if (document.getElementById("kkListe")) kaliteSayfaYenile();
    if (document.getElementById("hdListe")) holListeYenile();
    if (kartIdAc && kartBul(woBul(woId), kartIdAc)) kartModalAc(woId, kartIdAc); else modalKapat();
}

// =====================================================================
// HOL DETAYI
// =====================================================================
const HD = { sekme: "aktif", ara: "", acik: {} };
const WO_DURUM = { aktif: ["DEVAM EDİYOR", "aktif"], bekleyen: ["BEKLİYOR", "gri-r"], tamamlandi: ["TAMAMLANDI", "aktif"] };

function holDetay(holIdx) {
    const hol = HOLLER[holIdx];
    if (!hol) return bosDurum("alert-circle-outline", "Hol bulunamadı");
    HD.hol = holIdx;
    const say = d => IS_EMIRLERI.filter(w => w.holIdx === holIdx && w.durum === d).length;
    const ad = { aktif: "Aktif", bekleyen: "Bekleyen", tamamlandi: "Tamamlanan" };
    return canliBaslik("İŞ EMİRLERİ") + `
        <div class="canli-icerik dar-icerik">
            <div class="hd-ust">
                <a class="dugme kucuk kare" href="#uretim-holleri"><i class="mdi mdi-arrow-left"></i>Üretim Holleri</a>
                <b>${hol.ad}</b>
                <label class="liste-arama sag-it"><i class="mdi mdi-magnify"></i><input placeholder="İş emri / ürün ara..." value="${HD.ara}" oninput="HD.ara=this.value;holListeYenile()"></label>
            </div>
            <div class="hap-grup">${Object.keys(ad).map(d => `<button class="hap mor ${HD.sekme === d ? "aktif" : ""}" onclick="HD.sekme='${d}';sayfayiAc()">${ad[d]} <em>${say(d)}</em></button>`).join("")}</div>
            <div class="hd-alt-baslik"><b>${hol.ad} · ${say(HD.sekme)} ${ad[HD.sekme]} İş Emri</b>
                <small>${HD.sekme === "tamamlandi" ? "En son teslim edilenler en üstte" : "Geciken ve yakın teslimler en üstte"}</small></div>
            <div id="hdListe">${holListeHtml()}</div>
        </div>`;
}

function holListeHtml() {
    const q = HD.ara.toLocaleLowerCase("tr-TR");
    let l = IS_EMIRLERI.filter(w => w.holIdx === HD.hol && w.durum === HD.sekme
        && (!q || [w.no, w.parca, w.urunNo, w.siparis].join(" ").toLocaleLowerCase("tr-TR").includes(q)));
    const sabitOnce = (a, b) => (b.sabit ? 1 : 0) - (a.sabit ? 1 : 0);   // sabit iş emirleri her sekmede en üstte
    l = HD.sekme === "tamamlandi"
        ? l.sort((a, b) => sabitOnce(a, b) || (b.gecmis[0]?.zaman || 0) - (a.gecmis[0]?.zaman || 0))
        : l.sort((a, b) => sabitOnce(a, b) || (a.teslim ?? Infinity) - (b.teslim ?? Infinity));
    return l.length ? l.map(woKartHtml).join("") : bosDurum("clipboard-text-off-outline", "Bu sekmede iş emri yok");
}
function holListeYenile() { const el = document.getElementById("hdListe"); if (el) el.innerHTML = holListeHtml(); }

function woKartHtml(wo) {
    const h = woHesap(wo), s = sonIslem(wo);
    const [durumYazi, durumSinif] = wo.durum === "aktif" && h.gecikti ? ["GECİKEN", "durdu"] : WO_DURUM[wo.durum];
    const disHoller = {};
    wo.adimlar.forEach(a => { if (a.hol != null && a.hol >= 0 && a.hol !== wo.holIdx) disHoller[a.hol] = (disHoller[a.hol] || 0) + 1; });
    const bekleyenNumune = wo.kartlar.filter(k => k.kk).length;
    const acik = HD.acik[wo.id];
    return `<div class="kart wo-kart ${acik ? "acik" : ""}">
        <div class="wo-ust">
            <div class="wo-gorsel"><i class="mdi mdi-image-outline"></i><small>GÖRSEL</small></div>
            <div class="wo-govde">
                <div class="wo-satir">
                    <b class="mono wo-no">${wo.no}</b>${rozet(durumYazi, durumSinif)}
                    ${Object.entries(disHoller).map(([i, n]) => `<span class="mor-rozet"><i class="mdi mdi-swap-horizontal"></i>${n} operasyon ${HOLLER[i].ad}'de</span>`).join("")}
                    ${woKilitli(wo) ? `<span class="kilit-rozet"><i class="mdi mdi-lock"></i>KİLİTLİ</span>` : ""}
                    ${woDenetimIstegi(wo) ? `<span class="uyari-rozet kirmizi"><i class="mdi mdi-bell-ring"></i>Denetimci çağrıldı</span>` : ""}
                    ${bekleyenNumune ? `<span class="uyari-rozet"><i class="mdi mdi-microscope"></i>${bekleyenNumune} numune kalitede</span>` : ""}
                    <div class="wo-eylemler">
                        ${dugme("PDF İndir", { ikon: "file-pdf-box", tur: "kucuk kare" })}
                        <button class="dugme kucuk kare" ${woKilitli(wo) ? `disabled title="İş emri kilitli: düzenleme yetkisi yok"` : ""} onclick="durumGuncelleModal('${wo.id}')"><i class="mdi mdi-${woKilitli(wo) ? "lock" : "pencil-outline"}"></i>Durum Güncelle</button>
                        <a class="dugme kucuk kare mor" href="#akis-tahtasi/${wo.id}"><i class="mdi mdi-pulse"></i>ENG Live <i class="mdi mdi-arrow-right"></i></a>
                    </div>
                </div>
                <div class="wo-satir bilgi"><span>SİPARİŞ</span><b class="mono">${wo.siparis}</b><span>ÜRÜN NO</span><b class="mono">${wo.urunNo}</b><span>KALEM NO</span><b class="mono">${wo.kalem}</b>
                    <span class="soluk">· ${wo.parca}</span></div>
                <div class="wo-ilerleme"><div><i style="width:${h.ilerleme}%"></i></div><b class="mono">%${h.ilerleme}</b></div>
                <div class="wo-satir bilgi alt">
                    <span>TESLİM</span><b class="mono">${wo.teslim ? tarihNokta(new Date(wo.teslim)) : "—"}</b>
                    <span>TAHMİNİ TAMAMLANMA</span><b class="mono">${wo.durum === "tamamlandi" ? "—" : h.kalanDk ? tarihNokta(new Date(h.tahmini)) : "—"}</b>
                    <span>SON İŞLEM</span>${rozet(s.etiket, "son-" + s.sinif)}<small class="soluk">${s.yazi}</small>
                </div>
            </div>
            <button class="ikon-dugme wo-ac" onclick="HD.acik['${wo.id}']=!HD.acik['${wo.id}'];holListeYenile()" title="Operasyonları aç/kapat"><i class="mdi mdi-chevron-${acik ? "up" : "down"}"></i></button>
        </div>
        ${acik ? rotaEditorHtml(wo) : ""}
    </div>`;
}

function rotaEditorHtml(wo) {
    const opSecenek = sec => [...new Set([sec, ...OPERASYON_TANIMLARI.filter(o => o.tip === "Üretim").map(o => o.ad)])]
        .map(ad => `<option ${ad === sec ? "selected" : ""}>${ad}</option>`).join("");
    const toplam = wo.adimlar.reduce((t, a) => t + (a.sureTip === "toplam" ? a.sureDk / Math.max(1, wo.hedef) : a.sureDk), 0);
    const f = `woBul('${wo.id}')`, sonra = "holListeYenile()";
    return `<fieldset class="rota" ${woKilitli(wo) ? "disabled" : ""}>
        ${woKilitli(wo) ? `<div class="kilit-uyari"><i class="mdi mdi-lock"></i><span>İş emri <b>kilitli</b> (Tesviye'ye gönderildi): rota ve süreler düzenlenemez. Değişiklik için denetimciyi çağırın.</span></div>` : ""}
        <div class="kucuk-baslik">1 PARÇA İÇİN OPERASYONEL AKIŞ VE SÜRE YÖNETİMİ</div>
        <div class="rota-satir baslik"><span>OPERASYON</span><span>MAKİNA / KALİTE AYARI</span><span class="sag">SÜRE</span><span></span></div>
        ${wo.adimlar.map((a, i) => `<div class="rota-satir ${a.tip}">
            ${a.tip === "uretim"
                ? `<select class="secim" onchange="rotaDegistir(${f},${i},'ad',this.value);${sonra}">${opSecenek(a.ad)}</select>
                   <select class="secim" onchange="rotaDegistir(${f},${i},'tezgah',this.value);${sonra}"><option value="">Makina seç…</option>${TEZGAHLAR.map(t => `<option value="${t.kod}" ${t.kod === a.tezgah ? "selected" : ""}>${t.kod} — ${t.ad}</option>`).join("")}</select>`
                : a.tip === "kalite"
                ? `<span class="rota-ad">${a.ad} <em class="gri-rozet">QUALITY</em></span>
                   <div class="rota-kalite">
                     <select class="secim" title="Kontrol şekli" onchange="rotaDegistir(${f},${i},'kaliteMod',this.value);${sonra}">
                        <option value="numune" ${a.kaliteMod === "numune" ? "selected" : ""}>Numune</option><option value="tam" ${a.kaliteMod === "tam" ? "selected" : ""}>%100 kontrol</option></select>
                     <select class="secim" title="Hangi operasyonun parçalarını kontrol eder" onchange="rotaDegistir(${f},${i},'kaynakAdim',this.value);${sonra}">
                        ${wo.adimlar.map((x, j) => j < i && x.tip !== "kalite" ? `<option value="${j}" ${a.kaynakAdim === j ? "selected" : ""}>Kaynak: #${j + 1} ${x.ad}</option>` : "").join("")}</select>
                   </div>`
                : `<span class="rota-ad">${a.ad} <em class="gri-rozet">FASON</em></span><span class="soluk">—</span>`}
            <label class="sure-girdi"><input type="number" min="0" value="${a.sureDk}" onchange="rotaDegistir(${f},${i},'sureDk',this.value);${sonra}"><span>dk</span></label>
            <button class="ikon-dugme kucuk" title="İşlemi sil" onclick="rotaAdimSil(${f},${i});${sonra}"><i class="mdi mdi-close"></i></button>
        </div>`).join("")}
        <div class="rota-alt">
            <button class="dugme kucuk kare" onclick="rotaAdimEkle(${f});${sonra}"><i class="mdi mdi-plus"></i>İşlem ekle</button>
            <button class="dugme kucuk kare" onclick="rotaAdimEkle(${f},'kalite');${sonra}"><i class="mdi mdi-microscope"></i>Kalite noktası ekle</button>
            <span class="kucuk-baslik">TOPLAM SÜRE</span><b class="mono">${sureYaz(Math.round(toplam))}</b>
        </div>
    </fieldset>`;
}

function durumGuncelleModal(id) {
    const wo = woBul(id);
    if (!woDuzenlenebilir(wo)) return;
    modalAc(modalUst("Durum Güncelle", `${wo.no} · ${wo.parca}`) + `
        <div class="modal-govde"><label class="etiketli"><span>Yeni durum</span>
            <select class="secim" id="mDurum">${Object.entries(WO_DURUM).map(([k, [y]]) => `<option value="${k}" ${k === wo.durum ? "selected" : ""}>${y}</option>`).join("")}</select></label></div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Vazgeç</button>
            <button class="dugme birincil" onclick="if(woDurumAyarla(woBul('${id}'),document.getElementById('mDurum').value)){modalKapat();sayfayiAc();bildir('Durum güncellendi','basari')}">Kaydet</button></div>`);
}

// =====================================================================
// AKIŞ TAHTASI
// =====================================================================
const AT = { woId: null, panel: null, gecmisFiltre: "tumu" };

function akisTahtasi(oge, param) {
    const wo = woBul(param[0]);
    if (!wo) return `<div class="canli-icerik">${bosDurum("alert-circle-outline", "İş emri bulunamadı", "Örnek veri sıfırlanmış olabilir.")}<p style="text-align:center"><a class="dugme" href="#uretim-holleri">Üretim Hollerine dön</a></p></div>`;
    AT.woId = wo.id;
    document.title = `${wo.no} · Akış Tahtası | PlanFlow Klon`;
    setTimeout(esGorunurlukGuncelle, 0);   // tahta sayfaya yerleştikten sonra (arka plan sekmede de çalışır)
    return `<div class="at" id="akis">${akisIcHtml(wo)}</div>`;
}
function akisYenile() { const wo = woBul(AT.woId), el = document.getElementById("akis"); if (wo && el) { el.innerHTML = akisIcHtml(wo); esGorunurlukGuncelle(); } }

function akisIcHtml(wo) {
    const h = woHesap(wo), son = wo.gecmis[0];
    const kutu = (e, d, sinifAdi = "", alt = "") => `<div class="at-kutu ${sinifAdi}"><span>${e}</span><b>${d}</b>${alt ? `<small>${alt}</small>` : ""}</div>`;
    const sonKisiler = [...new Set(wo.gecmis.slice(0, 12).map(g => g.kisi))].slice(0, 4);
    return `
    <div class="at-ust">
        <button class="at-ikon" onclick="document.getElementById('uygulama').classList.add('menu-acik')" title="Menü"><i class="mdi mdi-menu"></i></button>
        <a class="at-geri" href="#uretim-holleri/${wo.holIdx}"><i class="mdi mdi-chevron-left"></i>Üretim Holleri</a>
        <span class="at-canli"><span class="canli-nokta"></span>ENG LIVE</span>
        <div class="at-is"><small>İŞ EMRİ</small>
            <div><b class="mono">${wo.no}</b><span class="hol-cip"><i class="mdi mdi-factory"></i>${HOLLER[wo.holIdx].ad}</span></div>
            <small class="soluk-acik">${wo.musteri} · ${wo.urunNo} · ${wo.parca}</small></div>
        <div class="at-istat">
            ${kutu("HEDEF", wo.hedef)}${kutu("HAMMADDE", `${wo.hammadde || "—"} <small>/ ${wo.hedef}</small>`)}
            ${kutu("İŞLEMDE", h.islemde, "mavi")}${kutu("ÜRETİLEN", h.uretilen, "yesil")}${kutu("FİRE", h.fire, h.fire ? "turuncu" : "")}
            ${kutu("TAHMİNİ BİTİŞ", h.kalanDk ? `${h.gecikti ? "⚠ " : ""}≈ ${sureYaz(h.kalanDk)}` : "—", h.gecikti ? "uyari" : "", h.kalanDk ? tarihSaat(h.tahmini) : "")}
        </div>
        <div class="at-sag">
            ${woKilitli(wo) ? `<span class="at-kilit" title="${tarihSaat(wo.kilit.zaman)} · ${wo.kilit.kisi}"><i class="mdi mdi-lock"></i>Düzenleme kilitli</span>` : ""}
            ${woDenetimIstegi(wo) ? `<span class="at-cagri-bekliyor" title="${woDenetimIstegi(wo).sebep}"><i class="mdi mdi-bell-ring"></i>Denetimci çağrıldı · ${woDenetimIstegi(wo).durum === "goruldu" ? "görüldü" : "bekleniyor"}</span>` : ""}
            <button class="denetim-cagir" onclick="denetimCagirModal('${wo.id}')"><i class="mdi mdi-account-alert"></i>Denetimciyi çağır</button>
            <button class="at-ikon" onclick="kurallarModal()" title="Akış ve tezgah kuralları"><i class="mdi mdi-help-circle-outline"></i></button>
            <a class="at-ikon" href="#uretim-kalite" title="Kalite kontrol ekranı"><i class="mdi mdi-microscope"></i></a>
            <button class="at-ikon" onclick="AT.panel='gecmis';akisYenile()" title="Geçmiş"><i class="mdi mdi-history"></i></button>
            <div class="at-kullanici"><div class="avatar">${bas(KULLANICI.ad)}</div><div><small>KULLANICI</small><b>${KULLANICI.ad}</b></div></div>
        </div>
    </div>
    <div class="at-ilerleme"><span class="kucuk-baslik">İLERLEME</span><div><i style="width:${h.ilerleme}%"></i></div><b class="mono">${h.uretilen} / ${wo.hedef} (%${h.ilerleme})</b></div>
    <div class="at-durum">
        <span class="kucuk-baslik">AKTİF</span>
        <div class="avatar-yigin">${sonKisiler.map((k, i) => `<div class="avatar mini" style="background:${["#7C3AED", "#059669", "#DC2626", "#0071E3"][i]};color:#fff" title="${k}">${bas(k)}</div>`).join("") || `<div class="avatar mini">—</div>`}</div>
        <span class="at-son">${son ? `<b>${saatYaz(new Date(son.zaman))}</b> <span class="mavi-yazi">${son.kisi}</span> ${son.metin.split(" · ")[0].toLocaleLowerCase("tr-TR")}` : "— Akış sakin · son eylem bilgisi henüz yok"}</span>
        <span class="sag-it"></span>
        ${h.kaliteToplam ? `<button class="cerceve-rozet" onclick="AT.panel='mudahale';akisYenile()"><i class="mdi mdi-microscope"></i>Kalite ${h.kaliteOnay}/${h.kaliteToplam}</button>` : ""}
        <span class="sutun-lejant"><i class="l-operasyon"></i>Operasyon<i class="l-pasif"></i>Tesviye · kalite · fason · kilitli (devre dışı)</span>
        <span class="kucuk-baslik">TESLİM</span>
        ${wo.teslim ? h.gecikti ? `<span class="uyari-rozet kirmizi">${h.gecikmeGun} gün gecikme</span>` : `<span class="cerceve-rozet">${tarihNokta(new Date(wo.teslim))}</span>` : `<span class="cerceve-rozet">—</span>`}
    </div>
    <div class="at-plan">${wo.adimlar.map(a => `<div><b>${a.ad}</b><small>${a.tezgah || "plan yok"}</small></div>`).join("")}</div>
    <div class="at-tahta" onscroll="esGorunurlukGuncelle()">${wo.adimlar.map((a, i) => sutunHtml(wo, a, i)).join("")}</div>
    <div class="at-yuzen">
        <button class="dugme kucuk kare" onclick="if(confirm('Bütün iş emirleri örnek veriye dönsün mü?'))akisSifirla()"><i class="mdi mdi-restore"></i>Denemeyi sıfırla</button>
        <button class="at-panel-dugme" onclick="AT.panel=AT.panel?null:'yogunluk';akisYenile()" title="Yan panel"><i class="mdi mdi-chevron-${AT.panel ? "right" : "left"}"></i></button>
    </div>
    ${AT.panel ? yanPanelHtml(wo) : ""}`;
}

// Gri sütunlar (kalite, özel proses, fason) ve Tesviye sonrası kilitli sütunlar tahtada devre dışıdır:
// kart açılmaz/sürüklenmez, bırakılmaz, düğmeler pasif. (Kalite kararları "Üretim Kalite Kontrol" ekranından verilir.)
// Üretim operasyonları (Helicoil, Montaj gibi özel prosesler dahil) Tesviye'ye gönderimle kilitlenmedikçe açıktır.
// Tesviye sütunu her zaman gri ve devre dışıdır; Tesviye'ye geçiş kaynak sütundaki "Hepsini Tesviyeye Gönder" ile yapılır.
const PASIF_MESAJ = "Bu sütun devre dışı: gri sütunlarda (Tesviye, kalite, fason) tahtadan işlem yapılamaz.";
const sutunPasif = (wo, i) => kilitliAdim(wo, i) || wo.adimlar[i]?.tip !== "uretim" || tesviyeAdimi(wo.adimlar[i]);

function sutunHtml(wo, a, i) {
    const kartlar = wo.kartlar.filter(k => k.adim === i);
    const { biten } = adimSayilari(wo, i);
    const kalite = a.tip === "kalite", numune = numuneAdimi(a), tur = adimTuru(a);
    const calisiyor = kartlar.some(k => k.durum === "uretimde" && !k.kk);
    const kalan = Math.max(0, wo.hedef - wo.kartlar.filter(k => k.durum !== "hurda" && (k.adim > i || (k.adim === i && k.durum === "tamamlandi"))).reduce((t, k) => t + k.adet, 0));
    const tahmin = a.tip === "uretim" && a.sureDk ? (a.sureTip === "toplam" ? (kalan ? a.sureDk : 0) : kalan * a.sureDk) : 0;
    const uykuda = kartlar.length && !calisiyor && !kartlar.some(k => k.kk);
    const disHol = a.hol != null && a.hol >= 0 && a.hol !== wo.holIdx;
    const kilitli = kilitliAdim(wo, i), pasif = sutunPasif(wo, i);
    const holSatiri = a.hol === -1 ? `<span class="soluk kucuk-yazi">🏭 fason · hol dışı tedarik</span>`
        : disHol ? `<span class="mor-rozet"><i class="mdi mdi-swap-horizontal"></i>${HOLLER[a.hol].ad}</span><b class="mor-yazi mini-uyari">BU OPERASYON ANA HOL DIŞINDA</b>`
        : `<span class="soluk kucuk-yazi">🏭 ${HOLLER[wo.holIdx].ad}</span><span class="gri-rozet mini">VARSAYILAN</span>`;
    const grup = (filtre, baslikYazi, sinifAdi = "") => {
        const g = kartlar.filter(filtre);
        return g.length ? `<div class="sutun-grup ${sinifAdi}"><span class="kucuk-baslik">${baslikYazi}</span><em>${g.length}</em></div>${g.map(k => kartHtml(wo, k, a)).join("")}` : "";
    };
    const kalitedekiler = wo.kartlar.filter(k => k.kk && !k.kk.tam && k.kk.hedef === i);
    const numuneler = kalitedekiler.filter(k => !teslimBekliyor(k))       // inceleme bekleyen / incelenen
        .sort((x, y) => (y.kk.tezgahBekliyor ? 1 : 0) - (x.kk.tezgahBekliyor ? 1 : 0));   // ayar kontrolü en üstte
    const onaylananlar = kalitedekiler.filter(teslimBekliyor);              // sonucu girildi, teslim bekliyor
    const sonuclar = wo.kartlar.filter(k => k.kaliteSonuc && !k.kk && !k.kaliteTam && k.kaliteAdi === a.ad);
    const govde = numune
        ? `
           ${numuneler.length ? `<div class="sutun-grup gelen"><span class="kucuk-baslik">GELEN İŞ</span><em>${numuneler.length}</em></div>
             ${numuneler.map(k => kartHtml(wo, k, a)).join("")}` : ""}
           ${onaylananlar.length ? `<div class="sutun-grup"><span class="kucuk-baslik">SONUÇ GİRİLDİ · TESLİM BEKLİYOR</span><em>${onaylananlar.length}</em></div>
             ${onaylananlar.map(k => kartHtml(wo, k, a)).join("")}` : ""}
           ${sonuclar.length ? `<div class="sutun-grup"><span class="kucuk-baslik">SONUÇLANAN</span><em>${sonuclar.length}</em></div>
             <div class="sonuc-ozet">${["Onaylandı", "Yeniden işlem", "Hurda"].map(x => { const n = sonuclar.filter(k => k.kaliteSonuc === x).length; return n ? `<button class="etiket-rozet sonuc-cip ${{ "Onaylandı": "aktif", "Yeniden işlem": "bakim", "Hurda": "durdu" }[x]}" title="Ayrıntıları gör" onclick="sonucBilgiModal('${wo.id}',${i},'${x}')">${x}: ${n} <i class="mdi mdi-information-outline"></i></button>` : ""; }).join("")}</div>` : ""}
           ${!kalitedekiler.length && !sonuclar.length ? `<div class="kart-yok">numune yok</div>` : ""}`
        : kalite
        ? grup(k => k.kk?.asama === "bekliyor", "KONTROL BEKLİYOR", "sari") + grup(k => k.kk?.asama === "inceleniyor", "İNCELENİYOR", "mavi")
          + grup(k => k.durum === "tamamlandi" && !k.kk, "ONAYLANDI", "yesil") + grup(k => k.durum === "hurda" && !k.kk, "FİRE (HURDA)", "kirmizi")
        : grup(k => k.durum === "tamamlandi" && !k.kk, "TAMAMLANDI", "yesil") + grup(k => k.durum === "uretimde" && !k.kk, "ÜRETİMDE")
          + grup(k => k.durum === "hazir" && !k.kk, "ÜRETİME HAZIR") + numuneRefleri(wo, kartlar)
          + grup(k => k.durum === "hurda" && !k.kk, "FİRE (HURDA)", "kirmizi");
    return `<div class="sutun ${a.tip} tur-${pasif || tur !== "ozel" ? tur : "operasyon"} ${calisiyor ? "calisiyor" : kartlar.length ? "dolu" : ""} ${disHol ? "dis-hol" : ""} ${kilitli ? "kilitli" : ""} ${pasif ? "devre-disi" : "acik-uretim"}"
        ${pasif ? `ondragover="event.preventDefault()" ondrop="event.preventDefault();bildir(${kilitli ? "KILIT_MESAJ" : "PASIF_MESAJ"})" title="${kilitli ? "Kilitli: iş Tesviye'ye gönderildi" : "Devre dışı: bu sütunda işlem yapılamaz"}"`
          : `ondragover="event.preventDefault();this.classList.add('uzerinde')" ondragleave="this.classList.remove('uzerinde')"
        ondrop="this.classList.remove('uzerinde');kartBirak(event, ${i})"`}>
        <div class="sutun-ust">
            <div class="ikili arasi">${calisiyor ? `<span class="nokta calisiyor"></span>` : ""}<b class="sutun-ad" title="${a.ad}">${a.ad}</b>
                ${kilitli ? `<span class="kilit-rozet"><i class="mdi mdi-lock"></i>KİLİTLİ</span>` : pasif ? `<span class="kilit-rozet"><i class="mdi mdi-cancel"></i>DEVRE DIŞI</span>` : uykuda ? `<span class="gri-rozet mini">UYKUDA</span>` : ""}<span class="sutun-no">#${i + 1}</span></div>
            <small class="kucuk-baslik">${kalite ? `KALİTE · ${numune ? "NUMUNE" : "%100 KONTROL"}` : tur === "fason" ? "FASON" : tur === "ozel" ? "ÖZEL PROSES" : "ÜRETİM"} · ${kalite ? `${numune ? numuneler.length : biten} / ${numune ? kalitedekiler.length + sonuclar.length : kartlar.filter(k => k.durum !== "hurda").reduce((t, k) => t + k.adet, 0)}` : `${biten} / ${wo.hedef}`}</small>
            <div class="sutun-hol">${holSatiri}</div>
            <small class="soluk">${kalite ? `kaynak: #${a.kaynakAdim + 1} ${adimAdi(wo, a.kaynakAdim)}` : `plan: ${a.tezgah || "—"}`}</small>
            <div class="ikili arasi">${a.sureDk ? `<span class="cerceve-rozet mini">⏱ ${a.sureDk} dk${a.sureTip === "toplam" ? " toplam" : "/parça"} · plan</span>` : kalite ? "" : `<span class="uyari-rozet mini">⏱ süre girilmedi</span>`}
                ${tahmin ? `<small class="mono">≈ ${sureYaz(tahmin)}</small>` : ""}</div>
        </div>
        ${kilitli ? `<div class="kilit-not"><i class="mdi mdi-lock-outline"></i>Tesviye'ye gönderildi · dokunulamaz</div>` : `${topluGonderHtml(wo, a, i)}
        <button class="sutun-ekle" ${pasif ? `disabled title="Devre dışı: bu sütunda işlem yapılamaz"` : `onclick="${kalite ? `kontrolModal('${wo.id}',${i})` : `yeniKartModal('${wo.id}',${i})`}"`}><i class="mdi mdi-${pasif ? "cancel" : "plus"}"></i>${kalite ? "Kontrol sonucu gir" : "Yeni kart oluştur"}</button>`}
        <div class="sutun-kartlar">${govde || `<div class="kart-yok">kart yok</div>`}</div>
    </div>`;
}

// Sıradaki adımı Tesviye olan sütunda: bütün kartları tek kart olarak Tesviye'ye gönderir.
// Kurallar tesviyeDurumu() / tesviyeyeGonder() içinde (akis-veri.js); engel varsa düğme pasif, sebebi title'da ve altında.
function topluGonderHtml(wo, a, i) {
    if (numuneAdimi(a) || !tesviyeAdimi(wo.adimlar[sonrakiAdim(wo, i)])) return "";   // numune kalite sütununda düğme yok
    const { adet, kartlar, engeller, bolunmus } = tesviyeDurumu(wo, i);
    const sebep = engeller.join(" · ");
    return `<div class="toplu-gonder-alan" title="${sebep || `${kartlar.length} kart · ${adet} adet Tesviye'ye tek kart olarak gider`}">
        <button class="sutun-ekle toplu-gonder" ${sebep ? "disabled" : ""} onclick="tesviyeyeGonderIstek('${wo.id}',${i})"><i class="mdi mdi-arrow-right-bold"></i>Hepsini Tesviyeye Gönder (${adet} adet)</button>
        ${sebep ? `<small class="toplu-gonder-sebep"><i class="mdi mdi-lock-outline"></i>${sebep}</small>`
          : bolunmus ? `<small class="toplu-gonder-sebep uyari"><i class="mdi mdi-alert-outline"></i>${kartlar.length} kart tek kartta birleşecek</small>` : ""}
    </div>`;
}

// Tesviye'ye geçişin ekran tarafı: düğme, sürükle-bırak, "Taşı" ve kart penceresi buraya gelir.
// tetikKartId: sürüklenen / penceresi açık kart (onay penceresinde "sütunun hepsi gider" uyarısı için)
function tesviyeyeGonderIstek(woId, kaynakAdim, onaylandi = false, tetikKartId = null) {
    const wo = woBul(woId);
    const r = tesviyeyeGonder(wo, kaynakAdim, onaylandi);
    if (r === "soru") return tesviyeOnayModal(woId, +kaynakAdim, tetikKartId);
    if (!r) return;
    bildir(`${r.adet} adet tek kart olarak ${adimAdi(wo, r.adim)} adımına gönderildi`, "basari");
    akisGecis(woId, r.id);
}

function tesviyeOnayModal(woId, kaynakAdim, tetikKartId) {
    const wo = woBul(woId), { kartlar, adet, hedef } = tesviyeDurumu(wo, kaynakAdim);
    const partiler = [...new Set(kartlar.map(k => k.parti))];
    const tek = tetikKartId && kartlar.length > 1 && kartlar.some(k => k.id === tetikKartId);
    const kilitlenecek = wo.adimlar.slice(0, hedef).map((x, j) => `#${j + 1} ${x.ad}`).join(", ");
    modalAc(modalUst(kartlar.length > 1 ? "Bölünmüş kartlar var" : "Tesviye'ye gönder", `${adimAdi(wo, kaynakAdim)} (#${kaynakAdim + 1}) → ${adimAdi(wo, hedef)} (#${hedef + 1})`) + `
        <div class="modal-govde">
            <div class="uyari-kutu"><i class="mdi mdi-alert-outline"></i><span>Bu operasyondaki <b>${kartlar.length} kart</b> (toplam <b>${adet} adet</b>)
                ${adimAdi(wo, hedef)}'ye <b>tek kart</b> olarak gönderilecek.</span></div>
            ${tek ? `<p class="normal-sarma kucuk-yazi">Sürüklediğiniz <b>#${tetikKartId}</b> kartı tek başına gitmez; <b>sütundaki bütün kartlar</b> birlikte gider.</p>` : ""}
            <span class="kucuk-baslik">BİRLEŞECEK KARTLAR · ${kartlar.length}</span>
            ${kartlar.map(k => `<div class="karar-satir"><div><b>#${k.id} · ${DURUM_YAZI[k.durum]} · ${k.adet} adet</b>
                <small>${k.tezgah || "tezgah yok"}${k.kisi ? ` · ${k.kisi}` : ""}${k.planDisi && k.neden ? ` · ${k.neden}` : ""}</small></div></div>`).join("")}
            <div class="kilit-uyari"><i class="mdi mdi-lock-alert-outline"></i><span>Gönderince <b>Tesviye'den önceki bütün operasyonlar griye düşer ve kilitlenir</b>
                (${kilitlenecek}); iş emrinin düzenleme yetkisi kalkar. Geri almak için denetimci gerekir.</span></div>
            ${partiler.length > 1 ? `<small class="soluk normal-sarma">Partiler farklı: ${partiler.join(", ")}. Birleşen kart ilk kartın partisini alır, notuna “Birleşik parti” yazılır.</small>` : ""}
        </div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Vazgeç</button>
            <button class="dugme birincil" onclick="tesviyeyeGonderIstek('${woId}',${kaynakAdim},true)"><i class="mdi mdi-${kartlar.length > 1 ? "call-merge" : "arrow-right-bold"}"></i>${kartlar.length > 1 ? "Birleştir ve Gönder" : "Gönder ve kilitle"}</button></div>`);
}

// Üretim sütunundaki KALİTE bölümü: numunenin kendisi kalite sütununda, burada referansı (fiş) durur
function numuneRefleri(wo, kartlar) {
    const l = kartlar.filter(k => k.kk && !k.kk.tam);
    return l.length ? `<div class="sutun-grup sari"><span class="kucuk-baslik">KALİTEDE</span><em>${l.length}</em></div>${l.map(k => numuneFisHtml(wo, k)).join("")}` : "";
}
function numuneFisHtml(wo, k) {
    const sonuc = teslimBekliyor(k) ? k.kk.sonuc : null;
    const durum = sonuc === "Onaylandı" ? "✓ Onaylandı · teslim alınmayı bekliyor" : sonuc === "Yeniden işlem" ? "↺ Yeniden işlem · teslim alınmayı bekliyor"
        : sonuc === "Hurda" ? "🗑 Hurda" : k.kk.asama === "inceleniyor" ? `🔍 İnceleniyor` : `⏳ İnceleme bekliyor`;
    return `<div data-kid="${k.id}" class="numune-fis ${sonuc ? `sonuc ${sonucSinif(sonuc)}` : k.kk.asama}" style="--bag:${bagRenk(k.id)}" ${bagOlaylari(k.id)} title="Bu numune kalitede; kararı kalite verir">
        <i class="mdi mdi-link-variant fis-ikon"></i>
        <span class="fis-govde"><b>${k.adet} adet numune</b><small>${adimAdi(wo, k.kk.hedef)} sütununda · #${k.id}${k.kk.onIslem ? ` · önce ${k.kk.onIslem}` : ""}</small>
            <small class="fis-durum">${durum} · ${k.kk.gonderen} · ${neZamanOnce(teslimBekliyor(k) ? k.kaliteZaman : k.kk.zaman)}</small>
            ${!teslimBekliyor(k) && k.kk.tezgahBekliyor ? tezgahBekliyorHtml(k) : ""}
            ${teslimBekliyor(k) ? teslimAlDugmesi(wo, k) : ""}
            ${esineGitDugmesi(k.id, "kart", adimAdi(wo, k.kk.hedef))}</span>
        <span class="fis-ok" title="Kart kalite sütununda">↗</span></div>`;
}
const sonucSinif = sonuc => ({ "Onaylandı": "s-onay", "Yeniden işlem": "s-yeniden", "Hurda": "s-hurda" }[sonuc] || "");
// Numune kalitedeyken parçanın tezgahı kalite sonucunu bekler
const ayarKontrolu = k => !!(k.kk && k.kk.tezgahBekliyor && !teslimBekliyor(k));
function tezgahBekliyorHtml(k) {
    const tz = TEZGAHLAR.find(t => t.kod === k.tezgah);
    return tz ? `<span class="tezgah-bekliyor"><i class="mdi mdi-pause-circle-outline"></i>${tz.kod} · tezgah bekliyor</span>`
              : `<span class="uyari-rozet mini">⚠ tezgah yok</span>`;
}
// SONUÇLANAN rozetine tıklayınca: hangi numune, nereden, ne zaman, şu an nerede
function sonucBilgiModal(woId, adim, sonuc) {
    const wo = woBul(woId), a = wo.adimlar[adim];
    const l = wo.kartlar.filter(k => k.kaliteSonuc === sonuc && !k.kk && !k.kaliteTam && k.kaliteAdi === a.ad);
    const aciklama = { "Onaylandı": "Bu numuneler kaliteden onay aldı ve operasyona teslim edildi.",
        "Yeniden işlem": "Bu numuneler yeniden işlem için kaynak operasyona geri gönderildi; operatör teslim aldığında “Üretime hazır” oldular.",
        "Hurda": "Bu numuneler kalite tarafından hurdaya ayrıldı ve fire olarak sayıldı." }[sonuc];
    modalAc(modalUst(`${a.ad} · ${sonuc}`, `${l.length} numune · ${wo.no}`) + `
        <div class="modal-govde">
            <div class="numune-bilgi"><i class="mdi mdi-information-outline"></i><span>${aciklama}</span></div>
            ${l.map(k => { const tz = TEZGAHLAR.find(t => t.kod === k.tezgah); return `<div class="karar-satir">
                <div><b>${k.adet} adet · #${k.id}</b>${rozet(sonuc, { "Onaylandı": "aktif", "Yeniden işlem": "bakim", "Hurda": "durdu" }[sonuc])}
                <small>Kaynak: ${adimAdi(wo, k.adim)} · tezgah: ${tz ? tz.kod : "—"} · ${k.kisi || "kişi yok"}</small>
                <small>Karar: ${tarihSaat(k.kaliteZaman)} (${neZamanOnce(k.kaliteZaman)}) · Şu an: <b>${k.durum === "hurda" ? "FİRE (HURDA)" : `${adimAdi(wo, k.adim)} · ${DURUM_YAZI[k.durum]}`}</b></small></div>
            </div>`; }).join("")}
        </div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Kapat</button></div>`);
}

// Sonucu girilmiş numune: Onay / Yeniden işlem / Hurda → "Teslim al"
function teslimAlDugmesi(wo, k) {
    const cagir = (mesaj) => `event.stopPropagation();if(numuneTeslimAl(woBul('${wo.id}'),kartBul(woBul('${wo.id}'),'${k.id}'))){bildir('${mesaj}','basari');teslimGecis('${wo.id}','${k.id}')}`;
    // Hurda: bilgi yazısı üstte, altında diğerleriyle aynı "Teslim al" (kırmızı)
    if (k.kk.sonuc === "Hurda") return `<span class="hurda-not"><i class="mdi mdi-delete-alert-outline"></i>Kalite bu parçayı hurdaya götürecek</span>
        <button class="teslim-al-dugme hurda" title="Parça fireye yazıldı" onclick="${cagir("Hurda teslim alındı; parça FİRE bölümünde.")}">Teslim al</button>`;
    const yeniden = k.kk.sonuc === "Yeniden işlem";
    return `<button class="teslim-al-dugme ${yeniden ? "yeniden" : ""}" title="${adimAdi(wo, k.adim)} operasyonuna teslim al" onclick="${cagir(yeniden
        ? "Teslim alındı; parça yeniden işlem için Üretime hazır."
        : "Teslim alındı. Ana kartla birleştirmek için karta tıklayıp Birleştir’i kullanın.")}">
        Teslim al</button>`;
}

// Sütun türü: üretim operasyonu beyaz; kalite, özel proses ve fason aynı gri "pasif" görünümde.
// Özel prosesler PlanFlow'un Üretim Holleri ekranındaki "ÖZEL PROSES" listesinden alındı.
const OZEL_PROSES = /Helicoil|Kaplama|Lazer Markalama|Markalama|Mekanik Montaj|Pim Çakma|Tesviye|Isıl İşlem|Boya|Yıkama|Paketleme/i;
function adimTuru(a) {
    if (a.tip === "kalite") return "kalite";
    if (a.tip === "fason") return "fason";
    return OZEL_PROSES.test(a.ad) ? "ozel" : "operasyon";
}

function kaliteRozeti(k) {
    if (teslimBekliyor(k)) return { "Onaylandı": `<span class="kalite-rozet yesil">✓ Onaylandı · teslim edilecek</span>`,
        "Yeniden işlem": `<span class="kalite-rozet turuncu">↺ Yeniden işlem · teslim edilecek</span>`,
        "Hurda": `<span class="kalite-rozet kirmizi">🗑 Hurda · hurdaya gidecek</span>` }[k.kk.sonuc];
    if (k.kk) return k.kk.asama === "inceleniyor" ? `<span class="kalite-rozet mavi">🔍 İnceleniyor</span>` : `<span class="kalite-rozet sari">🔍 İnceleme Bekliyor</span>`;
    return "";
}

// ---- Numune bağı: numune, ana kartı ve kalite sütunundaki fişi aynı renk ve 🔗 ile eşlenir ----
const BAG_RENKLER = ["#8B5CF6", "#0EA5E9", "#EC4899", "#14B8A6", "#F97316", "#6366F1", "#84CC16"];
// Eş rengi kartın DURUMUNA göre: inceleme bekliyor sarı, inceleniyor mavi, onaylandı yeşil,
// yeniden işlem turuncu, hurda kırmızı, üretime hazır gri.
const DURUM_RENK = { bekliyor: "#EAB308", inceleniyor: "#3B82F6", "Onaylandı": "#22C55E", "Yeniden işlem": "#F97316", "Hurda": "#EF4444",
    hazir: "#9CA3AF", uretimde: "#3B82F6", tamamlandi: "#22C55E", hurda: "#EF4444" };
function bagRenk(id) {
    const wo = AT.woId && woBul(AT.woId), k = wo && kartBul(wo, id);
    if (!k) return "#9CA3AF";
    if (k.kk) return teslimBekliyor(k) ? DURUM_RENK[k.kk.sonuc] : DURUM_RENK[k.kk.asama];
    return DURUM_RENK[k.durum] || "#9CA3AF";
}
// kaynakEl: fareyle üzerine gelinen öğe. Onun EŞİ ayrıca "bag-esi" alır: renklenir ve "🔗 EŞİ" etiketi çıkar.
function bagVurgula(idler, acik, kaynakEl) {
    idler.split(" ").filter(Boolean).forEach(id => {
        document.querySelectorAll(`[data-bag~="${id}"]`).forEach(el => {
            el.classList.toggle("bag-vurgu", !!acik);
            el.classList.toggle("bag-esi", !!acik && !!kaynakEl && el !== kaynakEl);
            el.style.setProperty("--vurgu", bagRenk(id));   // vurgu, üzerine gelinen numunenin renginde
        });
        kenarIsareti(id, acik);
    });
}

// Eşi tahtanın görünen alanı dışındaysa kenarda yönünü gösteren işaret (uzak sütunlar için)
function kenarIsareti(id, acik) {
    document.getElementById("kenarIsaret")?.remove();
    const tahta = document.querySelector(".at-tahta");
    if (!acik || !tahta) return;
    const el = [...document.querySelectorAll(`[data-bag~="${id}"]`)];
    if (el.length < 2) return;
    const alan = tahta.getBoundingClientRect(), sutunlar = [...tahta.querySelectorAll(".sutun")];
    const sira = e => sutunlar.indexOf(e.closest(".sutun"));
    const disarida = el.find(e => { const r = e.getBoundingClientRect(); return r.right < alan.left + 20 || r.left > alan.right - 20; });
    if (!disarida) return;
    const gorunen = el.find(e => e !== disarida), fark = sira(disarida) - sira(gorunen), sag = fark > 0;
    const hedefTur = disarida.classList.contains("numune-fis") ? "fişi" : "kartı";
    const isaret = document.createElement("div");
    isaret.id = "kenarIsaret";
    isaret.className = `kenar-isaret ${sag ? "sag" : "sol"}`;
    isaret.style.setProperty("--bag", bagRenk(id));
    isaret.innerHTML = `${sag ? "" : `<i class="mdi mdi-arrow-left"></i>`}<span>🔗 Eşi (${hedefTur}) <b>${Math.abs(fark)} sütun ${sag ? "sağda" : "solda"}</b> · #${sira(disarida) + 1} ${disarida.closest(".sutun").querySelector(".sutun-ad").textContent}<small>altındaki “gör” düğmesiyle gidebilirsiniz</small></span>${sag ? `<i class="mdi mdi-arrow-right"></i>` : ""}`;
    document.body.appendChild(isaret);
}

// "Eşine git": sadece eşi tahtanın görünen alanı dışındayken görünür (CSS: .es-gizli)
function esineGitDugmesi(id, hedef, hedefAd) {
    return `<button class="es-git" onclick="event.stopPropagation();bagaGit('${id}','${hedef}')">
        ${hedef === "fis" ? `<i class="mdi mdi-arrow-left"></i>Üretim operasyonunu gör` : `${hedefAd}'de gör<i class="mdi mdi-arrow-right"></i>`}</button>`;
}
// Tahta kaydırıldıkça hangi fiş/kartın eşinin ekran dışında kaldığını işaretler
function esGorunurlukGuncelle() {
    const tahta = document.querySelector(".at-tahta");
    if (!tahta) return;
    const alan = tahta.getBoundingClientRect();
    const gorunur = e => { const r = e.getBoundingClientRect(); return r.right > alan.left + 20 && r.left < alan.right - 20; };
    const ciftler = {};
    tahta.querySelectorAll("[data-bag]").forEach(e => (ciftler[e.dataset.bag] ||= []).push(e));
    Object.values(ciftler).forEach(l => l.forEach(e => e.classList.toggle("es-gizli", l.length > 1 && l.some(x => x !== e && !gorunur(x)))));
}
window.addEventListener("resize", esGorunurlukGuncelle);

// Bağın diğer ucuna git: tahtayı kaydırır ve eşini parlatır
function bagaGit(id, hedef) {
    document.getElementById("kenarIsaret")?.remove();
    const el = document.querySelector(hedef === "fis" ? `.numune-fis[data-bag~="${id}"]` : `.akis-kart[data-bag~="${id}"]`);
    if (!el) return bildir("Eşi bulunamadı");
    const hareketAz = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;   // erişilebilirlik: animasyonsuz kaydır
    el.scrollIntoView({ behavior: hareketAz ? "auto" : "smooth", block: "nearest", inline: "center" });
    el.classList.remove("bag-parla"); void el.offsetWidth; el.classList.add("bag-parla");
    [60, 700].forEach(ms => setTimeout(esGorunurlukGuncelle, ms));   // kaydırma bitince "Eşine git" düğmelerini tazele
    setTimeout(() => el.classList.remove("bag-parla"), 2200);
}
const bagOlaylari = idler => idler ? `data-bag="${idler}" onmouseenter="bagVurgula('${idler}',1,this)" onmouseleave="bagVurgula('${idler}',0,this)"` : "";

function kartHtml(wo, k, a) {
    const pasifYer = sutunPasif(wo, wo.adimlar.indexOf(a)) || kilitliAdim(wo, k.adim);   // kartın çizildiği sütun devre dışı mı
    const tz = TEZGAHLAR.find(t => t.kod === k.tezgah);
    const durumSinif = k.kk ? `kk-${k.kk.asama} ${teslimBekliyor(k) ? sonucSinif(k.kk.sonuc) : ""}` : k.durum === "hurda" ? "hurda" : k.durum;
    const ikon = { tamamlandi: "check-circle", uretimde: "progress-clock", hazir: "circle-outline", hurda: "delete-variant" }[k.durum];
    const numune = k.kk && !k.kk.tam;
    const idler = numune ? k.id : "";
    const ayar = ayarKontrolu(k);   // bağ sadece kalitedeki numune kartı ↔ kaynaktaki fiş
    const renk = numune ? bagRenk(k.id) : null;
    return `<div data-kid="${k.id}" class="akis-kart ${durumSinif} ${ayar ? "ayar-kontrolu" : ""} ${k.planDisi ? "plan-disi" : ""} ${renk ? "bagli" : ""}" ${renk ? `style="--bag:${renk}"` : ""} ${bagOlaylari(idler)}
        ${!pasifYer && ((k.durum !== "hurda" && !k.kk) || (teslimBekliyor(k) && k.kk.sonuc !== "Hurda")) ? `draggable="true" ondragstart="event.dataTransfer.setData('text/plain','${k.id}')"` : ""}
        ${pasifYer ? `aria-disabled="true"` : `onclick="kartModalAc('${wo.id}','${k.id}')"`}>
        <div class="ikili arasi"><span class="ikili">${k.durum === "hurda" ? `<span class="fire-etiket">FİRE</span>` : `<i class="mdi mdi-${ikon} durum-ikon"></i>`}<b class="kart-adet">${k.adet}</b><small>adet${k.durum === "hurda" ? " hurda" : ""}</small></span>
            <span class="ikili sag-rozetler">${ayar ? `<span class="ayar-rozet">⚠ AYAR KONTROLÜ</span>` : ""}${k.planDisi ? `<span class="uyari-rozet mini">⚠ PLAN DIŞI</span>` : ""}${kaliteRozeti(k)}</span></div>
        ${numune ? `<div class="bag-bilgi"><i class="mdi mdi-link-variant"></i><span>${adimAdi(wo, k.adim)}</span></div>` : ""}
        <div class="kart-etiketler">
            ${numune && !teslimBekliyor(k) && k.kk.tezgahBekliyor ? tezgahBekliyorHtml(k)
              : a.tip !== "kalite" || k.tezgah || numune ? (tz ? `<span class="gri-rozet mini"><i class="mdi mdi-cog"></i>${tz.kod}</span><span class="mor-rozet mini">${tz.hol}</span>` : a.tip === "uretim" || numune ? `<span class="uyari-rozet mini">⚠ tezgah yok</span>` : "") : ""}
            ${k.kisi ? `<span class="gri-rozet mini"><i class="mdi mdi-account"></i>${k.kisi}</span>` : ""}
        </div>
        ${k.kk?.onIslem ? `<small class="soluk">Önce ${k.kk.onIslem} yapıldı</small>` : ""}
        ${k.kaynak && a.tip === "kalite" && !numune ? `<small class="soluk">Kalite Kontrol ← ${k.kaynak}</small>` : ""}
        ${k.neden ? `<small class="turuncu-yazi">${k.neden}</small>` : ""}
        ${k.not ? `<small class="kart-not">"${k.not}"</small>` : ""}
        ${numune ? esineGitDugmesi(k.id, "fis", adimAdi(wo, k.adim)) : ""}
    </div>`;
}

// ---- Sürükle-bırak ve taşıma ----
function kartBirak(e, hedefAdim) {
    e.preventDefault();
    const wo = woBul(AT.woId), kart = kartBul(wo, e.dataTransfer.getData("text/plain"));
    if (kart && teslimBekliyor(kart)) {
        if (kart.kk.sonuc === "Hurda") return bildir("Hurda parça teslim alınmaz; kalite hurdaya götürecek.");
        if (hedefAdim !== kart.adim) return bildir(`Numune sadece geldiği operasyona (#${kart.adim + 1} ${adimAdi(wo, kart.adim)}) teslim alınabilir`);
        if (numuneTeslimAl(wo, kart)) { bildir("Numune teslim alındı", "basari"); teslimGecis(wo.id, kart.id); }
        return;
    }
    if (!kart || kart.adim === hedefAdim) return;
    if (kilitliAdim(wo, kart.adim) || kilitliAdim(wo, hedefAdim)) return bildir(KILIT_MESAJ);
    if (sutunPasif(wo, hedefAdim)) return bildir(PASIF_MESAJ);
    // Tesviye'ye ileri bırakma: tek kart değil, kaynak sütunun hepsi (tek kural)
    if (hedefAdim > kart.adim && tesviyeAdimi(wo.adimlar[hedefAdim])) return tesviyeyeGonderIstek(wo.id, kart.adim, false, kart.id);
    // Numune modundaki kalite sütununa bırakmak = "Kaliteye gönder" (Sorun A2)
    if (numuneAdimi(wo.adimlar[hedefAdim])) return kart.durum === "tamamlandi" ? kaliteyeGonderModal(wo.id, kart.id, hedefAdim)
        : bildir("Kaliteye sadece tamamlanan kart gönderilebilir. Önce kartı “Tamamlandı” yapın.");
    tasiIstek(wo.id, kart.id, hedefAdim);
}
function tasiIstek(woId, id, hedefAdim, secenek, sebep) {
    const wo = woBul(woId), kart = kartBul(wo, id);
    if (+hedefAdim > kart.adim && tesviyeAdimi(wo.adimlar[+hedefAdim])) return tesviyeyeGonderIstek(woId, kart.adim, false, id);   // "Taşı → Tesviye"
    const r = kartTasi(wo, kart, hedefAdim, secenek, sebep);
    if (r === "soru") return geriTasiModal(woId, id, +hedefAdim);
    if (!r) return;
    bildir(`Kart ${adimAdi(wo, +hedefAdim)} adımına taşındı${kart.planDisi ? ` (plan dışı: ${kart.neden})` : ""}`, kart.planDisi ? "bilgi" : "basari");
    akisGecis(woId, id);
}

function geriTasiModal(woId, id, hedefAdim) {
    const wo = woBul(woId), kart = kartBul(wo, id);
    modalAc(modalUst("Kart geri taşınıyor", `${kart.adet} adet · ${adimAdi(wo, kart.adim)} → ${adimAdi(wo, hedefAdim)}`) + `
        <div class="modal-govde">
            <div class="uyari-kutu"><i class="mdi mdi-alert-outline"></i><span>Geri taşınan kart <b>PLAN DIŞI</b> olarak işaretlenir. Durumu ve tezgahı korunur.</span></div>
            <label class="etiketli"><span>Geri dönme sebebi</span>
                <textarea class="secim metin-kutu" id="mGeriSebep" rows="3" placeholder="Örn. ölçü tutmadı, tekrar işlenecek…"
                    oninput="document.getElementById('mGeriTasi').disabled=!this.value.trim()"></textarea></label>
        </div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Vazgeç</button>
            <button class="dugme birincil" id="mGeriTasi" disabled onclick="tasiIstek('${woId}','${id}',${hedefAdim},'geri',document.getElementById('mGeriSebep').value)">Geri taşı</button></div>`);
    setTimeout(() => document.getElementById("mGeriSebep")?.focus(), 30);
}

function kaliteyeGonderModal(woId, id, hedefZorla) {
    const wo = woBul(woId), kart = kartBul(wo, id);
    if (kart.durum !== "tamamlandi") return bildir("Kaliteye sadece tamamlanan kart gönderilebilir. Önce kartı “Tamamlandı” yapın.");
    const hedef = hedefZorla ?? kaliteHedefOner(wo, kart.adim).hedef;   // kalite adımı otomatik: planlı olan, yoksa sonraki
    if (hedef < 0) return bildir("Bu iş emrinin rotasında kalite adımı yok. Rota düzenleyiciden ekleyebilirsiniz.");
    const qAd = adimAdi(wo, hedef);
    const gonder = bekliyor => `const n=kaliteyeGonder(woBul('${woId}'),kartBul(woBul('${woId}'),'${id}'),document.getElementById('mNumAdet').value,${hedef},null,${bekliyor});if(n){bildir('${bekliyor ? "Ayar kontrolü talebi kaliteye iletildi" : "Numune kaliteye gönderildi"}','basari');akisGecis('${woId}',n.id)}`;
    modalAc(modalUst(`${qAd} Kontrol`, `Hedef adım: ${qAd}`) + `
        <div class="modal-govde">
            <label class="etiketli"><span>Numune adedi</span><input class="secim" type="number" min="1" max="${kart.adet}" value="1" id="mNumAdet"></label>
            <p class="ayar-soru">${qAd} sürecinde tezgahın durdurulmasını ya da bekletilmesini gerektiren bir durum var mı?</p>
            <div class="ayar-secenek evet"><b>EVET DERSEN</b>
                <ul><li>Bu bilgi kalite birimine aktarılır.</li><li>Talep kalite ekranında en üstte durur.</li>
                <li>“Ayar kontrolü” olarak işaretlenir ve karar verilene dek uyarı çerçevesiyle yanıp söner.</li></ul></div>
            <div class="ayar-secenek hayir"><b>HAYIR DERSEN</b><span>Kart normal şekilde taşınır; üretim ara kontrol sürerken devam edebilir.</span></div>
        </div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Vazgeç</button>
            <span class="sag-grup"><button class="dugme" onclick="${gonder(false)}">Hayır</button>
            <button class="dugme turuncu-dugme" onclick="${gonder(true)}"><i class="mdi mdi-pause-circle-outline"></i>Evet, tezgah bekliyor</button></span></div>`);
    setTimeout(() => document.getElementById("mNumAdet")?.select(), 30);
}

function kontrolModal(woId, adim) {
    const wo = woBul(woId), bekleyen = wo.kartlar.filter(k => k.kk && k.kk.hedef === adim);
    modalAc(modalUst("Kontrol sonucu gir", `${wo.adimlar[adim].ad} (#${adim + 1})`) + `
        <div class="modal-govde">${bekleyen.length ? bekleyen.map(k => kaliteKararSatiri(wo, k)).join("")
            : bosDurum("check-circle-outline", "Kontrol bekleyen numune yok", numuneAdimi(wo.adimlar[adim]) ? `Numune göndermek için #${wo.adimlar[adim].kaynakAdim + 1} ${adimAdi(wo, wo.adimlar[adim].kaynakAdim)} sütunundaki bir karta tıklayıp “Kaliteye gönder” deyin.` : "Önceki adımdaki tamamlanan kartı bu sütuna taşıyın.")}</div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Kapat</button></div>`);
}
function kaliteKararSatiri(wo, k, sonraModal = true) {
    const cagir = (fn, arg) => `if(${fn}(woBul('${wo.id}'),kartBul(woBul('${wo.id}'),'${k.id}')${arg ? `,'${arg}'` : ""}))akisGecis('${wo.id}','${k.id}');`;
    return `<div class="karar-satir">
        <div><b>${k.adet} adet · #${k.id}</b>${kaliteRozeti(k)}<small>← ${adimAdi(wo, k.adim)} · ${k.kk.gonderen} · ${neZamanOnce(k.kk.zaman)}${k.kk.onIslem ? ` · önce ${k.kk.onIslem}` : ""}</small></div>
        <div class="karar-dugmeler">${teslimBekliyor(k) ? `<small class="soluk">${k.kk.sonuc === "Hurda" ? "Hurda. Kalite parçayı hurdaya götürecek; operatör bildirimi görecek." : `${k.kk.sonuc}. Operatör, kaynak operasyondaki fişten “Teslim al” ile alacak.`}</small>` : `
            ${k.kk.asama === "bekliyor" ? `<button class="dugme kucuk kare" onclick="${cagir("kaliteIncele")}">İncelemeye al</button>` : ""}
            <button class="dugme kucuk kare yesil" onclick="${cagir("kaliteSonucVer", "Onaylandı")}">Onayla</button>
            <button class="dugme kucuk kare turuncu-dugme" onclick="${cagir("kaliteSonucVer", "Yeniden işlem")}">Yeniden işlem</button>
            <button class="dugme kucuk kare kirmizi-dugme" onclick="${cagir("kaliteSonucVer", "Hurda")}">Hurda</button>`}
        </div></div>`;
}

function kurallarModal() {
    modalAc(modalUst("Akış kuralları", "Bu klon bu kurallarla çalışır. Ekiple tartışmak için KALITE-TASARIMI.md dosyasına bakın.") + `
        <div class="modal-govde">
            <span class="kucuk-baslik">KARTIN HAREKETİ</span>
            <div class="bilgi-tablo genis-etiket">
                <span>İleri sürükleme</span><b>Hedefte “Üretime hazır” olur. Bitmeden ya da adım atlayarak taşınırsa plan dışı işaretlenir. Numune kalite adımları adım atlama sayılmaz.</b>
                <span>Tesviye'ye geçiş</span><b>Sadece sıradaki adımı Tesviye olan operasyondan, önceki operasyonlarda parça kalmamışken ve kalitede numune yokken. Sütunda “Üretime hazır” ya da “Üretimde” kart varsa geçilemez; hepsi “Tamamlandı” olunca Tesviye'ye tek kart olarak gider (plan dışı sayılmaz). Birden fazla kart varsa birleştirme onayı sorulur. Düğme, sürükle-bırak ve “Taşı” aynı kuralla çalışır.</b>
                <span>Gri sütunlar</span><b>Tesviye, kalite ve fason sütunları ile Tesviye'ye gönderildikten sonra kilitlenen operasyonlar tahtada devre dışıdır (diğer üretim operasyonları — Helicoil, Montaj dahil — kilitlenmedikçe açıktır): kart açılmaz, sürüklenmez, bırakılmaz, “Yeni kart / Kontrol sonucu” düğmeleri pasiftir. Kalite kararları “Üretim Kalite Kontrol” ekranından verilir; Tesviye'ye geçiş kaynak sütundaki “Hepsini Tesviyeye Gönder” ile yapılır.</b>
                <span>Tesviye'ye gönderdikten sonra</span><b>Tesviye'den önceki bütün operasyonlar griye düşer ve kilitlenir (kart taşınamaz, açılan pencere salt okunur, yeni kart yok); iş emrinin rota ve durum düzenlemesi kapanır. Değişiklik için “Denetimciyi çağır”; kilidi denetimci açar.</b>
                <span>Geri sürükleme</span><b>Geri dönme sebebi yazılır; kart PLAN DIŞI işaretlenir, durumu ve tezgahı korunur.</b>
                <span>Ara Kalite'ye gönderme</span><b>“Tezgah bekliyor mu?” sorulur. Evet → “Ayar kontrolü”: kalitede en üstte durur, karar verilene dek yanıp söner.</b>
                <span>Numune kalite sütununa bırakma</span><b>Taşıma yapılmaz; “Kaliteye gönder” penceresi açılır.</b>
                <span>Kaliteye gönder</span><b>Numune kartı kalite sütununa geçer (GELEN İŞ); kaynak sütunda 🔗 referans fişi kalır.</b>
                <span>Sonuç girilince</span><b>Kart kalitede bekler. Onay ve yeniden işlemde operatör kaynak operasyondaki fişten “Teslim al” der (ya da kartı kendi sütununa sürükler). Hurdada fişte “Kalite bu parçayı hurdaya götürecek” bilgisi çıkar, operatör yine “Teslim al” der. Kaliteye sadece “Tamamlandı” kart gönderilir; numune kalitedeyken tezgahı “bekliyor” görünür.</b>
                <span>%100 kontrol adımı</span><b>Bütün parçalar sütuna taşınır; ret → kaynak operasyona “Üretime hazır” olarak döner.</b>
            </div>
            <span class="kucuk-baslik">TEZGAH ETİKETİ</span>
            <div class="bilgi-tablo genis-etiket">${TEZGAH_KURALLARI.map(([d, k]) => `<span>${d}</span><b>${k}</b>`).join("")}</div>
        </div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Kapat</button></div>`, true);
}

// ---- Yan panel ----
function yanPanelHtml(wo) {
    const sekmeler = [["yogunluk", "chart-bar", "Yoğunluk"], ["mudahale", "alert-outline", "Müdahale"], ["gecmis", "history", "Geçmiş"]];
    const planDisi = wo.kartlar.filter(k => k.planDisi && k.neden !== "Yeniden işlem");
    const yeniden = wo.kartlar.filter(k => k.neden === "Yeniden işlem");
    const kalitede = wo.kartlar.filter(k => k.kk);
    const hurda = wo.kartlar.filter(k => k.durum === "hurda");
    const rozetSayi = { mudahale: planDisi.length + yeniden.length + kalitede.length, gecmis: wo.gecmis.length };
    const satir = (k, ikon, yazi) => `<div class="yp-satir tik" onclick="kartModalAc('${wo.id}','${k.id}')">${ikon} ${k.adet} adet · ${yazi}<small>${adimAdi(wo, k.adim)}</small></div>`;
    let govde = "";
    if (AT.panel === "yogunluk") {
        const toplam = wo.kartlar.filter(aktifKart).reduce((t, k) => t + k.adet, 0);
        const tezgahlar = {};
        wo.kartlar.filter(k => k.tezgah && aktifKart(k)).forEach(k => { tezgahlar[k.tezgah] = (tezgahlar[k.tezgah] || 0) + k.adet; });
        govde = `<span class="kucuk-baslik">ADIMDA BULUNAN ADET</span>
            ${wo.adimlar.map((a, i) => { const n = adimSayilari(wo, i).toplam, nn = wo.kartlar.filter(k => k.kk && k.kk.hedef === i).length;
                return `<div class="yp-satir ${n || nn ? "" : "soluk"}"><span class="nokta" style="background:${n || nn ? (a.tip === "kalite" ? "var(--turuncu)" : "var(--mor)") : "var(--cerceve)"}"></span>${a.ad}<b>${numuneAdimi(a) ? `${nn} numune` : n}</b></div>`; }).join("")}
            <div class="yp-toplam"><span class="kucuk-baslik">AKIŞTAKİ TOPLAM</span><b>${toplam}</b><small>/ ${wo.hedef} · ${hurda.reduce((t, k) => t + k.adet, 0)} hurda hariç</small></div>
            <span class="kucuk-baslik">AKTİF TEZGAH · ${Object.keys(tezgahlar).length}</span>
            ${Object.entries(tezgahlar).map(([t, n]) => `<div class="yp-satir"><i class="mdi mdi-cog"></i>${t}<b>${n}</b></div>`).join("") || `<small class="soluk">Tezgaha atanmış kart yok</small>`}`;
    } else if (AT.panel === "mudahale") {
        govde = `<span class="kucuk-baslik">🔍 KALİTEDE BEKLEYEN NUMUNE · ${kalitede.length}</span>${kalitede.map(k => satir(k, "🔍", `${adimAdi(wo, k.kk.hedef)} · ${k.kk.asama === "inceleniyor" ? "inceleniyor" : "bekliyor"}`)).join("") || `<small class="soluk">Yok</small>`}
            <span class="kucuk-baslik">⚠ PLAN DIŞI KARTLAR · ${planDisi.length}</span>${planDisi.map(k => satir(k, "⚠", k.neden)).join("") || `<small class="soluk">Yok</small>`}
            <span class="kucuk-baslik">↺ YENİDEN İŞLEM · ${yeniden.length}</span>${yeniden.map(k => satir(k, "↺", k.kaliteSonuc ? "kalite kararı" : "geri taşındı")).join("") || `<small class="soluk">Yok</small>`}
            <span class="kucuk-baslik">✗ FİRE (HURDA) · ${hurda.length}</span>${hurda.map(k => satir(k, "✗", k.kaliteSonuc === "Hurda" ? "kalite kararı" : "üretimde ayrıldı")).join("") || `<small class="soluk">Yok</small>`}`;
    } else {
        const l = wo.gecmis.filter(g => AT.gecmisFiltre === "tumu" || (AT.gecmisFiltre === "disi") === !!g.planDisi);
        govde = `<div class="cipler">${[["tumu", "Tümü", wo.gecmis.length], ["disi", "Plan dışı", wo.gecmis.filter(g => g.planDisi).length], ["ici", "Plan içi", wo.gecmis.filter(g => !g.planDisi).length]]
            .map(([k, ad, n]) => `<button class="cip ${AT.gecmisFiltre === k ? "aktif" : ""}" onclick="AT.gecmisFiltre='${k}';akisYenile()">${ad}<em>${n}</em></button>`).join("")}</div>
            ${l.map(g => `<div class="yp-olay ${g.planDisi ? "disi" : ""} ${g.tur}"><small class="soluk">${neZamanOnce(g.zaman)}</small>
                <b>${g.metin}</b><small>${wo.parca} · İE ${wo.no}</small><small class="kucuk-baslik">${g.kisi} · ${tarihSaat(g.zaman)}</small></div>`).join("") || `<small class="soluk">Kayıt yok</small>`}`;
    }
    return `<aside class="yan-panel">
        <div class="yp-sekmeler">${sekmeler.map(([k, ikon, ad]) => `<button class="${AT.panel === k ? "aktif" : ""}" onclick="AT.panel='${k}';akisYenile()">
            <i class="mdi mdi-${ikon}"></i>${rozetSayi[k] ? `<em>${rozetSayi[k]}</em>` : ""}${ad}</button>`).join("")}
            <button class="ikon-dugme kucuk" onclick="AT.panel=null;akisYenile()"><i class="mdi mdi-close"></i></button></div>
        <div class="yp-govde">${govde}</div>
    </aside>`;
}

// ---- Kart detay penceresi ----
function kartModalAc(woId, id) {
    const wo = woBul(woId), k = kartBul(wo, id);
    if (!k) return modalKapat();
    const a = wo.adimlar[k.adim];
    const W = `woBul('${wo.id}')`, K = `kartBul(${W},'${k.id}')`, sonra = `akisSonrasi('${wo.id}','${k.id}')`;
    const bilgi = [["Kart ID", `#${k.id}`], ["Adım", `${a.ad} (#${k.adim + 1})`],
        ["Durum", k.kk ? `🔍 Kalitede — ${adimAdi(wo, k.kk.hedef)} (${k.kk.asama === "inceleniyor" ? "inceleniyor" : "inceleme bekliyor"})` : `${k.durum === "tamamlandi" ? "✓ " : ""}${DURUM_YAZI[k.durum]}${k.durum === "tamamlandi" ? " (sonraki adıma aktarılmaya hazır)" : ""}`],
        ["Adet", k.adet], ["Tezgah", k.tezgah || "—"], ["Kişi", k.kisi || "—"], ["Kaynak", k.kaynak || "—"], ["Oluşturan", k.olusturan],
        ["Zaman", tarihSaat(k.zaman)], ["Hammadde partisi", `${k.parti} (stoktan)`],
        ...(k.oncekiTezgah ? [["Önceki tezgah", k.oncekiTezgah]] : []), ...(k.planDisi || k.neden ? [["Not", k.neden]] : []),
        ...(k.kaliteSonuc ? [["Kalite sonucu", `${k.kaliteSonuc} · ${k.kaliteAdi} · ${tarihSaat(k.kaliteZaman)}`]] : [])];
    const hareketler = wo.gecmis.filter(g => g.metin.includes("#" + k.id));
    // Araya numune kalite adımı giriyorsa tekil "sonraki adıma aktar" yok: geçiş sütundaki toplu düğme, sürükle-bırak ya da "Taşı" ile
    const sn = sonrakiAdim(wo, k.adim);
    const sonrakiAd = sn >= 0 && !wo.adimlar.slice(k.adim + 1, sn).some(numuneAdimi) ? wo.adimlar[sn].ad : null;
    const kilitli = sutunPasif(wo, k.adim), griSutun = !kilitliAdim(wo, k.adim);
    const islemYapilabilir = !k.kk && k.durum !== "hurda" && !kilitli;
    modalAc(modalUst(`Kart · ${k.adet} adet · #${k.id}`, `${a.ad} (#${k.adim + 1})`) + `
    <div class="modal-govde">
        <div class="bilgi-tablo">${bilgi.map(([e, d]) => `<span>${e}</span><b>${d}</b>`).join("")}</div>
        ${k.kk && !k.kk.tam ? `<div class="bag-bilgi buyuk" style="--bag:${bagRenk(k.id)}"><i class="mdi mdi-link-variant"></i><span>${teslimBekliyor(k) ? (k.kk.sonuc === "Hurda" ? `Kalite bu numuneyi <b>hurdaya</b> ayırdı ve hurdaya götürecek.` : `Kalite sonucu: <b>${k.kk.sonuc}</b>. <b>${adimAdi(wo, k.adim)}</b> operasyonundaki fişten “Teslim al” ile alın (ya da kartı oraya sürükleyin).`) : `Bu numune <b>${adimAdi(wo, k.kk.hedef)}</b> sütununda inceleniyor; <b>${adimAdi(wo, k.adim)}</b> sütununda referansı görünür.`}
            ${anaKart(wo, k) ? `Ayrıldığı ana kart: <b>#${k.kokKart}</b> (${anaKart(wo, k).adet} adet). Onaylanınca ona geri katılabilir.` : "Kartın tamamı gönderildi."}</span></div>` : ""}
        ${k.kk && !kilitli ? `<span class="kucuk-baslik">KALİTE KARARI</span>${kaliteKararSatiri(wo, k, false)}` : ""}
        ${k.kaliteSonuc === "Onaylandı" && !k.kk && anaKart(wo, k) && anaKart(wo, k).adim === k.adim ? `<button class="dugme yesil kare tam" onclick="if(numuneAnayaKat(${W},${K})){bildir('Numune ana karta katıldı','basari');akisSonrasi('${wo.id}')}">
            <i class="mdi mdi-call-merge"></i>Onaylı numuneyi ana karta katıl → #${k.kokKart} (${anaKart(wo, k).adet} + ${k.adet} adet)</button>` : ""}
        ${kilitli && griSutun ? `<div class="kilit-uyari"><i class="mdi mdi-cancel"></i><span>Bu kart <b>devre dışı</b> bir sütunda (${a.tip === "kalite" ? "kalite" : a.tip === "fason" ? "fason" : a.ad}): tahtadan işlem yapılamaz${a.tip === "kalite" ? "; kalite kararı “Üretim Kalite Kontrol” ekranından verilir" : ""}.</span></div>` : ""}
        ${kilitli && !griSutun ? `<div class="kilit-uyari"><i class="mdi mdi-lock"></i><span>Bu kart <b>kilitli</b>: iş Tesviye'ye gönderildi, bu operasyona dokunulamaz.
            Değişiklik gerekiyorsa tahtanın üstündeki <b>“Denetimciyi çağır”</b> ile isteyin.</span></div>` : ""}
        <span class="kucuk-baslik">ATAMA</span>
        <div class="iki-kolon" ${kilitli ? `style="pointer-events:none;opacity:.55"` : ""}>
            <label class="etiketli"><span>TEZGAH</span><select class="secim" onchange="kartAta(${W},${K},'tezgah',this.value);${sonra}"><option value="">— Atama yok —</option>${TEZGAHLAR.map(t => `<option value="${t.kod}" ${t.kod === k.tezgah ? "selected" : ""}>${t.kod} — ${t.ad}</option>`).join("")}</select></label>
            <label class="etiketli"><span>KİŞİ</span><select class="secim" onchange="kartAta(${W},${K},'kisi',this.value);${sonra}"><option value="">— Atama yok —</option>${PERSONEL.filter(p => /operator|tesviye|kalite|measurement/.test(p.rol)).map(p => `<option ${p.ad === k.kisi ? "selected" : ""}>${p.ad}</option>`).join("")}</select></label>
        </div>
        ${islemYapilabilir ? `
        <span class="kucuk-baslik">DURUM</span>
        <div class="bolumlu-sekme">${DURUM_SIRASI.map(d => `<button class="${k.durum === d ? "aktif" : ""}" onclick="if(kartDurum(${W},${K},'${d}'))akisGecis('${wo.id}','${k.id}')">${DURUM_YAZI[d]}</button>`).join("")}</div>
        <span class="kucuk-baslik">ÜRETİM AKSİYONLARI</span>
        <div class="aksiyonlar">
            <div class="aksiyon vurgu ${k.durum !== "tamamlandi" ? "pasif" : ""}"><i class="mdi mdi-microscope"></i><div><b>Kaliteye gönder</b><small>${k.durum === "tamamlandi" ? "numune ayır, akış bozulmaz" : "önce kartı “Tamamlandı” yapın"}</small></div>
                <button class="dugme kucuk kare birincil" ${k.durum !== "tamamlandi" ? "disabled" : ""} onclick="kaliteyeGonderModal('${wo.id}','${k.id}')">Gönder…</button></div>
            <div class="aksiyon"><i class="mdi mdi-call-split"></i><div><b>Böl</b><small>iki ayrı kart</small></div>
                <input type="number" min="1" max="${k.adet - 1}" placeholder="adet" id="mBol"><button class="dugme kucuk kare" onclick="if(kartBol(${W},${K},document.getElementById('mBol').value))akisGecis('${wo.id}','${k.id}')">Böl</button></div>
            <div class="aksiyon"><i class="mdi mdi-call-merge"></i><div><b>Birleştir</b><small>aynı adımdaki bir kartla birleştir</small></div>
                <button class="dugme kucuk kare" onclick="birlestirModal('${wo.id}','${k.id}')">Seç…</button></div>
            <div class="aksiyon"><i class="mdi mdi-delete-variant"></i><div><b>Fire ekle</b><small>hurdaya ayır</small></div>
                <input type="number" min="1" max="${k.adet}" placeholder="adet" id="mFire"><button class="dugme kucuk kare" onclick="if(fireEkle(${W},${K},document.getElementById('mFire').value))akisGecis('${wo.id}','${k.id}')">Ekle</button></div>
            <div class="aksiyon genis"><i class="mdi mdi-arrow-right-bold-box-outline"></i><div><b>Taşı</b><small>ileri sadece sıradaki adıma; geri taşımada sebep sorulur</small></div>
                <select class="secim" id="mTasi">${wo.adimlar.map((x, i) => { const ileriYasak = i > k.adim && i !== sonrakiAdim(wo, k.adim);
                    return `<option value="${i}" ${i === sonrakiAdim(wo, k.adim) ? "selected" : ""} ${i === k.adim || ileriYasak || kilitliAdim(wo, i) ? "disabled" : ""}>#${i + 1} ${x.ad}${kilitliAdim(wo, i) ? " (kilitli)" : numuneAdimi(x) && i > k.adim ? " (Kaliteye gönder kullanın)" : ileriYasak ? " (adım atlanamaz)" : i > k.adim && tesviyeAdimi(x) ? " (sütunun hepsi tek kart olur)" : ""}</option>`; }).join("")}</select>
                <button class="dugme kucuk kare" onclick="tasiIstek('${wo.id}','${k.id}',document.getElementById('mTasi').value)">Taşı</button></div>
        </div>
        ${sonrakiAd ? tesviyeAdimi(wo.adimlar[sn])
            ? `<button class="dugme birincil kare tam" onclick="tesviyeyeGonderIstek('${wo.id}',${k.adim},false,'${k.id}')"><i class="mdi mdi-check-all"></i>${sonrakiAd}'ye gönder (sütunun hepsi tek kart olur)</button>`
            : `<button class="dugme birincil kare tam" onclick="if(kartSonrakiAdim(${W},${K}))akisGecis('${wo.id}','${k.id}')"><i class="mdi mdi-check-all"></i>Tamamla ve sonraki adıma aktar (${sonrakiAd})</button>` : ""}` : ""}
        <span class="kucuk-baslik">HAREKETLER (${hareketler.length})</span>
        ${hareketler.map(g => `<div class="yp-olay ${g.planDisi ? "disi" : ""}"><small class="soluk">${tarihSaat(g.zaman)}</small><b>${g.metin}</b><small class="kucuk-baslik">${g.kisi}</small></div>`).join("") || `<small class="soluk">Bu kart için kayıt yok</small>`}
    </div>
    <div class="modal-alt">${kilitli ? "" : `<button class="dugme kare turuncu-dugme" onclick="if(confirm('Kart silinsin mi?')){kartSil(${W},${K});akisGecis('${wo.id}','${k.id}','silindi');bildir('Kart silindi')}">Sil</button>`}
        <button class="dugme kare" onclick="modalKapat()">Kapat</button></div>`, true);
}

function birlestirModal(woId, id) {
    const wo = woBul(woId), k = kartBul(wo, id);
    const adaylar = wo.kartlar.filter(x => birlesebilir(k, x))
        .sort((a, b) => (b.id === k.kokKart) - (a.id === k.kokKart) || (b.kokKart === k.id) - (a.kokKart === k.id));
    const ayni = adaylar.filter(x => ayniGrup(x, k));
    const W = `woBul('${woId}')`;
    modalAc(modalUst("Birleştir", `#${k.id} · ${k.adet} adet · ${DURUM_YAZI[k.durum]} · ${adimAdi(wo, k.adim)}`) + `
        <div class="modal-govde">
            <p class="soluk kucuk-yazi normal-sarma">Bu kart seçtiğiniz karta katılır. Birleşen kart, <b>seçilen kartın durumunu ve tezgahını</b> alır.</p>
            ${adaylar.length ? adaylar.map(x => { const ana = x.id === k.kokKart || x.kokKart === k.id; return `<div class="karar-satir ${ana ? "ana-aday" : ""}" ${ana ? `style="--bag:${bagRenk(k.kokKart === x.id ? k.id : x.id)}"` : ""}>
                <div><b>#${x.id} · ${x.adet} adet</b><span class="gri-rozet mini">${DURUM_YAZI[x.durum]}</span>${kaliteRozeti(x)}${ana ? `<span class="bag-cip satir-ici"><i class="mdi mdi-link-variant"></i>${x.id === k.kokKart ? "ana kart" : "bu karttan ayrılmış numune"}</span>` : ""}
                    <small>${x.tezgah || "tezgah yok"}${x.kisi ? ` · ${x.kisi}` : ""} · sonuç: ${x.adet + k.adet} adet, ${DURUM_YAZI[x.durum]}</small></div>
                <div class="karar-dugmeler"><button class="dugme kucuk kare ${ana ? "yesil" : "birincil"}" onclick="if(kartBirlestirIle(${W},kartBul(${W},'${k.id}'),kartBul(${W},'${x.id}'))){bildir('Kartlar birleştirildi','basari');akisGecis('${woId}','${k.id}','→ #${x.id} ile birleşti','${x.id}')}">Bununla birleştir</button></div>
            </div>`; }).join("") : bosDurum("call-merge", "Birleştirilecek kart yok", "Aynı adımda, kalitede ya da hurdada olmayan başka kart bulunmuyor.")}
        </div>
        <div class="modal-alt"><button class="dugme" onclick="kartModalAc('${woId}','${id}')">Geri</button>
            ${ayni.length ? `<button class="dugme" onclick="if(kartBirlestir(${W},kartBul(${W},'${id}'))){akisSonrasi('${woId}','${id}')}">Aynı durumdaki ${ayni.length} kartın hepsini al</button>` : ""}</div>`);
}

function yeniKartModal(woId, adim) {
    const wo = woBul(woId);
    const onerilen = Math.max(1, wo.hedef - wo.kartlar.filter(k => k.adim >= adim && aktifKart(k)).reduce((t, k) => t + k.adet, 0));
    modalAc(modalUst("Yeni kart oluştur", `${wo.adimlar[adim].ad} (#${adim + 1})`) + `
        <div class="modal-govde"><label class="etiketli"><span>Adet</span><input class="secim" type="number" min="1" id="mYeniAdet" value="${onerilen}"></label>
        <small class="soluk">Hedef ${wo.hedef} adet. Kart “Üretime hazır” olarak açılır ve operasyonun planlı tezgahını alır.</small></div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Vazgeç</button>
        <button class="dugme birincil" onclick="const y=kartOlustur(woBul('${woId}'),${adim},document.getElementById('mYeniAdet').value);if(y){akisGecis('${woId}',y.id);bildir('Kart oluşturuldu','basari')}">Oluştur</button></div>`);
    setTimeout(() => document.getElementById("mYeniAdet")?.select(), 30);
}

// =====================================================================
// ÜRETİM KALİTE KONTROL — tahtadaki numuneleri kalite ekibinin gözünden gösterir
// =====================================================================
const KQ = { bolum: "tumu", asama: "bekliyor", ara: "" };
function kaliteKayitlari() {
    return IS_EMIRLERI.flatMap(wo => wo.kartlar.filter(k => k.kk || k.kaliteSonuc).map(k => ({ wo, k,
        tam: k.kk ? k.kk.tam : !!k.kaliteTam,
        asama: k.kk && !teslimBekliyor(k) ? k.kk.asama : "sonuclandi",
        adim: k.kk ? adimAdi(wo, k.kk.hedef) : k.kaliteAdi })));
}
function uretimKaliteSayfa() {
    const hepsi = kaliteKayitlari(), b = r => KQ.bolum === "tumu" || (KQ.bolum === "tam") === r.tam;
    const l = hepsi.filter(b), sonuc = s => l.filter(r => r.k.kaliteSonuc === s && r.asama === "sonuclandi").length;
    return baslik("Kalite Kontrol", { alt: "Akış tahtasından gelen numuneler ve %100 kontroller — sonuç girildiğinde kart tahtada kendiliğinden döner" }) + `
        <div class="alt-sekmeler">${[["tumu", "view-grid-outline", "Tümü"], ["numune", "flask-outline", "Numune (ara kalite)"], ["tam", "check-decagram-outline", "%100 Kontrol"]].map(([k, ikon, ad]) =>
            `<button class="${KQ.bolum === k ? "aktif" : ""}" onclick="KQ.bolum='${k}';sayfayiAc()"><i class="mdi mdi-${ikon}"></i>${ad} <em>${hepsi.filter(r => k === "tumu" || (k === "tam") === r.tam).filter(r => r.asama !== "sonuclandi").length}</em></button>`).join("")}</div>
        <div class="arac-cubugu">${aramaKutusu("İş emri, parça, operasyon veya gönderen ara...", "KQ.ara=this.value;kaliteSayfaYenile()", true)}</div>
        <div class="kart-satir dort">
            ${ikonKart("clock-outline", l.filter(r => r.asama !== "sonuclandi").length, "Bekleyen", "#F59E0B", "inceleme bekliyor + inceleniyor")}
            ${ikonKart("check-circle-outline", sonuc("Onaylandı"), "Onaylanan", "#22C55E")}
            ${ikonKart("delete-outline", sonuc("Hurda"), "Hurda", "#DC2626")}
            ${ikonKart("refresh", sonuc("Yeniden işlem"), "Yeniden İşlem", "#A855F7")}
        </div>
        <div class="bolumlu-sekme">${[["bekliyor", "İnceleme Bekliyor"], ["inceleniyor", "İncelemede"], ["sonuclandi", "Sonuçlanan"]].map(([k, ad]) =>
            `<button class="${KQ.asama === k ? "aktif" : ""}" onclick="KQ.asama='${k}';sayfayiAc()">${ad} <em>${l.filter(r => r.asama === k).length}</em></button>`).join("")}</div>
        <div id="kkListe">${kaliteSayfaListeHtml()}</div>`;
}
function kaliteSayfaListeHtml() {
    const q = KQ.ara.toLocaleLowerCase("tr-TR");
    const l = kaliteKayitlari().filter(r => (KQ.bolum === "tumu" || (KQ.bolum === "tam") === r.tam) && r.asama === KQ.asama
        && (!q || [r.wo.no, r.wo.parca, r.adim, adimAdi(r.wo, r.k.adim), r.k.kk?.gonderen].join(" ").toLocaleLowerCase("tr-TR").includes(q)))
        .sort((a, b) => (ayarKontrolu(b.k) - ayarKontrolu(a.k)) || ((b.k.kk?.zaman || b.k.kaliteZaman || 0) - (a.k.kk?.zaman || a.k.kaliteZaman || 0)));
    if (!l.length) return bosDurum("clipboard-check-outline", "Bu listede kayıt yok", "Akış Tahtası'nda bir karta tıklayıp “Kaliteye gönder” diyerek numune gönderebilirsiniz.");
    return `<div class="muayene-izgara">${l.map(({ wo, k, tam, adim }) => `<div class="kart muayene-kart ${ayarKontrolu(k) ? "ayar-kontrolu" : ""}">
        ${ayarKontrolu(k) ? `<span class="ayar-rozet">⚠ AYAR KONTROLÜ · tezgah bekliyor</span>` : ""}
        <div class="ikili arasi"><b class="mono">${wo.no}</b>${k.kk ? kaliteRozeti(k) : rozet(k.kaliteSonuc, { "Onaylandı": "aktif", "Hurda": "durdu" }[k.kaliteSonuc] || "bakim")}</div>
        <b>${wo.parca}</b>
        <small>${adimAdi(wo, k.adim)} → <b>${adim}</b> · ${tam ? "%100 kontrol" : "numune"} · ${HOLLER[wo.holIdx].ad}</small>
        <div class="ikili arasi"><span><b>${k.adet}</b> adet · #${k.id}</span><small>${k.kk ? `${k.kk.gonderen} · ${neZamanOnce(k.kk.zaman)}` : neZamanOnce(k.kaliteZaman)}</small></div>
        ${k.kk?.onIslem ? `<span class="gri-rozet">Önce ${k.kk.onIslem} yapıldı</span>` : ""}${k.planDisi && k.kk ? `<span class="uyari-rozet">⚠ ${k.neden}</span>` : ""}
        ${k.kk ? kaliteKararSatiri(wo, k, false).replace('class="karar-satir"', 'class="karar-satir yalin"') : ""}
        <a class="mavi-yazi kucuk-yazi" href="#akis-tahtasi/${wo.id}"><i class="mdi mdi-view-column-outline"></i> Akış tahtasında aç</a>
    </div>`).join("")}</div>`;
}
function kaliteSayfaYenile() { if (document.getElementById("kkListe")) sayfayiAc(); }

// =====================================================================
// DENETİMCİ ÇAĞRISI — operatör tarafı (pencere) ve denetimci tarafı (#denetim ekranı, zil, anlık bildirim)
// Veri: akis-veri.js (DENETIM_ISTEKLERI, denetimciCagir, denetimDurum, woKilitAc)
// =====================================================================
const DC = { sebep: null };
function denetimCagirModal(woId) {
    const wo = woBul(woId), acik = woDenetimIstegi(wo);
    DC.sebep = null;
    const gecerli = `(DC.sebep||document.getElementById('mDcNot').value.trim())&&!(DC.sebep==='Diğer'&&!document.getElementById('mDcNot').value.trim())`;
    modalAc(modalUst("Denetimciyi çağır", `${wo.no} · ${HOLLER[wo.holIdx].ad} · ${KULLANICI.ad}`) + `
        <div class="modal-govde">
            ${acik ? `<div class="uyari-kutu"><i class="mdi mdi-bell-ring-outline"></i><span>Bu iş emri için açık bir çağrı var: <b>${acik.sebep}</b> (${neZamanOnce(acik.zaman)}, ${acik.durum === "goruldu" ? "denetimci gördü" : "bekleniyor"}). Yine de yeni çağrı gönderebilirsiniz.</span></div>` : ""}
            <span class="kucuk-baslik">SEBEP SEÇİN</span>
            <div class="dc-sebepler">${DENETIM_SEBEPLERI.map(x => `<button type="button" class="dc-sebep" onclick="DC.sebep=DC.sebep==='${x}'?null:'${x}';document.querySelectorAll('.dc-sebep').forEach(b=>b.classList.toggle('aktif',b.textContent===DC.sebep));document.getElementById('mDcGonder').disabled=!(${gecerli})">${x}</button>`).join("")}</div>
            <label class="etiketli"><span>Açıklama (sebebi kendiniz de yazabilirsiniz)</span>
                <textarea class="secim metin-kutu" id="mDcNot" rows="3" placeholder="Örn. 3. operasyonda ölçü tutmadı, kilitli kartı geri almak gerekiyor…"
                    oninput="document.getElementById('mDcGonder').disabled=!(${gecerli})"></textarea></label>
            <small class="soluk normal-sarma">İstek denetimcinin ekranına bildirim olarak düşer: “${KULLANICI.ad} ${HOLLER[wo.holIdx].ad}'den sizi çağırıyor · ${wo.no} iş emrinde problem var”.</small>
        </div>
        <div class="modal-alt"><button class="dugme" onclick="modalKapat()">Vazgeç</button>
            <button class="dugme kirmizi-dugme" id="mDcGonder" disabled onclick="if(denetimciCagir(woBul('${woId}'),DC.sebep,document.getElementById('mDcNot').value)){modalKapat();bildir('Denetimci çağrıldı; isteğiniz denetimcinin ekranına düştü','basari');akisSonrasi('${woId}');denetimRozetGuncelle()}"><i class="mdi mdi-send"></i>Denetimciye gönder</button></div>`);
    setTimeout(() => document.getElementById("mDcNot")?.focus(), 30);
}

const cagriMetni = i => `<b>${i.kisi}</b> ${HOLLER[i.holIdx]?.ad || "?"}'den sizi çağırıyor · <b>${i.woNo}</b> iş emrinde problem var`;
const DENETIM_DURUM = { yeni: ["YENİ", "durdu"], goruldu: ["GÖRÜLDÜ", "bakim"], cozuldu: ["ÇÖZÜLDÜ", "aktif"] };

// ---- Denetimci ekranı (#denetim) ----
const DN = { sekme: "acik" };
function denetimSayfa() {
    denetimYukle();
    const acik = DENETIM_ISTEKLERI.filter(denetimAcik), l = DN.sekme === "acik" ? acik : DENETIM_ISTEKLERI.filter(i => !denetimAcik(i));
    return baslik("Denetim Çağrıları", { alt: "Akış tahtasından “Denetimciyi çağır” ile gelen istekler. Yeni çağrı geldiğinde bu ekrana ve zile bildirim düşer.", ikon: "account-alert-outline" }) + `
        <div class="alt-sekmeler">${[["acik", "bell-ring-outline", "Açık", acik.length], ["cozuldu", "check-circle-outline", "Çözülen", DENETIM_ISTEKLERI.length - acik.length]].map(([k, ikon, ad, n]) =>
            `<button class="${DN.sekme === k ? "aktif" : ""}" onclick="DN.sekme='${k}';sayfayiAc()"><i class="mdi mdi-${ikon}"></i>${ad} <em>${n}</em></button>`).join("")}</div>
        <div id="dnListe">${l.length ? l.map(i => { const wo = woBul(i.woId), [dy, ds] = DENETIM_DURUM[i.durum];
            return `<div class="kart dn-kart ${i.durum}">
                <div class="ikili arasi"><span class="dn-baslik"><i class="mdi mdi-bell-ring"></i><span>${cagriMetni(i)}</span></span>${rozet(dy, ds)}</div>
                <div class="dn-sebep"><b>${i.sebep}</b>${i.aciklama ? `<span>“${i.aciklama}”</span>` : ""}</div>
                <small class="soluk">${tarihSaat(i.zaman)} (${neZamanOnce(i.zaman)})${wo ? ` · ${wo.parca} · ${wo.urunNo}` : " · iş emri bulunamadı"}${wo && woKilitli(wo) ? " · 🔒 iş emri kilitli" : ""}${i.cozen ? ` · çözen: ${i.cozen}, ${tarihSaat(i.cozumZaman)}` : ""}</small>
                <div class="dn-eylemler">
                    ${wo ? `<a class="dugme kucuk kare mor" href="#akis-tahtasi/${wo.id}"><i class="mdi mdi-pulse"></i>Akış tahtasında aç</a>` : ""}
                    ${i.durum === "yeni" ? `<button class="dugme kucuk kare" onclick="if(denetimDurum('${i.id}','goruldu')){denetimRozetGuncelle();sayfayiAc()}"><i class="mdi mdi-eye-check-outline"></i>Görüldü</button>` : ""}
                    ${wo && woKilitli(wo) && denetimAcik(i) ? `<button class="dugme kucuk kare turuncu-dugme" onclick="if(confirm('${wo.no} kilidi açılsın mı? Tesviye öncesi operasyonlar ve iş emri yeniden düzenlenebilir olur.')&&woKilitAc(woBul('${wo.id}'))){bildir('Kilit açıldı','basari');sayfayiAc()}"><i class="mdi mdi-lock-open-variant-outline"></i>Kilidi aç</button>` : ""}
                    ${denetimAcik(i) ? `<button class="dugme kucuk kare yesil" onclick="if(denetimDurum('${i.id}','cozuldu')){denetimRozetGuncelle();bildir('Çağrı çözüldü','basari');sayfayiAc()}"><i class="mdi mdi-check"></i>Çözüldü</button>` : ""}
                </div></div>`; }).join("") : bosDurum("bell-check-outline", DN.sekme === "acik" ? "Açık çağrı yok" : "Çözülen çağrı yok")}</div>`;
}

// ---- Zil rozeti (üst çubuk): açık çağrı sayısı; tıklayınca denetim ekranı ----
function denetimRozetGuncelle() {
    const zil = document.querySelector(".bildirim-dugme");
    if (!zil) return;
    const n = DENETIM_ISTEKLERI.filter(i => i.durum === "yeni").length;
    zil.title = n ? `${n} yeni denetim çağrısı` : "Bildirimler";
    zil.onclick = () => { location.hash = "#denetim"; };
    let em = zil.querySelector(".zil-sayi");
    if (!n) return em?.remove();
    if (!em) { em = document.createElement("em"); em.className = "zil-sayi"; zil.appendChild(em); }
    em.textContent = n;
}

// ---- Anlık bildirim: başka sekmede/ekranda gönderilen çağrı bu ekrana düşer (storage olayı) ----
function denetimBildirimiGoster(i) {
    let yigin = document.getElementById("dnYigin");
    if (!yigin) { yigin = document.createElement("div"); yigin.id = "dnYigin"; yigin.className = "dn-yigin"; document.body.appendChild(yigin); }
    const el = document.createElement("div");
    el.className = "dn-bildirim"; el.dataset.id = i.id;
    el.innerHTML = `<i class="mdi mdi-bell-ring dn-zil"></i>
        <div><small class="kucuk-baslik">DENETİMCİ ÇAĞRISI</small><p>${cagriMetni(i)}</p><span class="dn-sebep-kisa">${i.sebep}${i.aciklama ? ` · “${i.aciklama}”` : ""}</span>
            <div class="dn-eylemler"><a class="dugme kucuk kare mor" href="#akis-tahtasi/${i.woId}" onclick="this.closest('.dn-bildirim').remove()">İş emrini aç</a>
            <a class="dugme kucuk kare" href="#denetim" onclick="this.closest('.dn-bildirim').remove()">Denetim ekranı</a></div></div>
        <button class="ikon-dugme kucuk" title="Kapat" onclick="this.closest('.dn-bildirim').remove()"><i class="mdi mdi-close"></i></button>`;
    yigin.prepend(el);
}
window.addEventListener("storage", e => {
    if (e.key === DENETIM_ANAHTAR) {
        const onceki = new Set(DENETIM_ISTEKLERI.map(i => i.id));
        denetimYukle();
        DENETIM_ISTEKLERI.filter(i => !onceki.has(i.id) && i.durum === "yeni").reverse().forEach(denetimBildirimiGoster);
        denetimRozetGuncelle();
        if (document.getElementById("dnListe")) sayfayiAc();
        if (document.getElementById("akis")) akisYenile();   // operatör tahtasında "bekleniyor / görüldü" rozeti
    }
    if (e.key === AKIS_ANAHTAR) {   // başka sekmede kilit açıldı / kart değişti: açık ekranı tazele
        try { IS_EMIRLERI = JSON.parse(e.newValue) || IS_EMIRLERI; } catch (x) { /* bozuk kayıt: elimizdekiyle devam */ }
        if (document.getElementById("akis")) akisYenile();
        if (document.getElementById("hdListe")) holListeYenile();
    }
});
document.addEventListener("DOMContentLoaded", denetimRozetGuncelle);

// ---- Sayfa kaydı ----
GIZLI_SAYFALAR["akis-tahtasi"] = { id: "akis-tahtasi", ad: "Akış Tahtası", ikon: "view-column-outline", menu: "uretim-holleri" };
SAYFALAR["akis-tahtasi"] = akisTahtasi;
SAYFALAR["uretim-kalite"] = uretimKaliteSayfa;
// Menüde yoksa (sade sürüm) Kalite Kontrol ekranı gizli sayfa olarak açılabilsin (tahtadaki mikroskop bağlantısı)
if (!tumOgeler.some(o => o.id === "uretim-kalite")) GIZLI_SAYFALAR["uretim-kalite"] = { id: "uretim-kalite", ad: "Üretim Kalite Kontrol", ikon: "check-decagram-outline", menu: "uretim-holleri" };
SAYFALAR["denetim"] = denetimSayfa;
TAM_EKRAN["akis-tahtasi"] = true;
