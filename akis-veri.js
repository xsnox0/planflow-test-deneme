// =====================================================================
// İŞ EMRİ VE AKIŞ TAHTASI VERİ MODELİ  (kalite tasarımı: KALITE-TASARIMI.md)
//
// İş emri (wo)
//   adimlar: operasyon rotası; her adım bir sütun.
//     { ad, tip: "uretim" | "kalite" | "fason", hol (null = iş emrinin holü, -1 = fason),
//       tezgah (plan), sureDk, sureTip: "parca" | "toplam",
//       kalite adımlarında:  kaliteMod: "numune" | "tam", kaynakAdim }
//         numune → parçalar sütuna taşınmaz; üretim operasyonundan "Kaliteye gönder"
//                  ile numune ayrılır, numune kaynak operasyonda "KALİTE" bölümünde durur.
//                  Akış bu adımı atlayabilir (adım atlama sayılmaz).
//         tam    → %100 kontrol; bütün parçalar sütuna taşınır (ör. Son Kontrol).
//   kartlar: parça partileri.
//     { id, adim, adet, durum: "hazir" | "uretimde" | "tamamlandi" | "hurda",
//       tezgah, kisi, planDisi, neden, parti, kaynak, olusturan, zaman, not,
//       kk: null | { asama: "bekliyor" | "inceleniyor" | "sonuclandi", sonuc, hedef, tam, onIslem, gonderen, zaman },
//         kk.tezgahBekliyor: gönderirken "tezgah bekliyor" denildiyse "Ayar kontrolü" talebi
//         (numunede sonuç girilince kart kalitede "sonuclandi" olarak bekler; operatör "Teslim al" der.
//          Hurda kararında kart hurda sayılır, operatör sadece bilgilendirildiğini onaylar)
//       kaliteSonuc: null | "Onaylandı" | "Yeniden işlem" | "Hurda", kaliteZaman, kaliteAdi,
//       kokKart: numunenin ayrıldığı ana kartın id'si (onaydan sonra ona geri katılır) }
//   gecmis: her işlemin kaydı (en yeni başta).
//
// Veri tarayıcının localStorage'ında saklanır.
// =====================================================================

const AKIS_ANAHTAR = "planflow-klon-akis-v6";
const SIMDI = () => Date.now();
const DK = 60000, SA = 60 * DK, GUN = 24 * SA;
const kartId = () => Math.floor(Math.random() * 0xffff).toString(16).padStart(4, "0");

// [ad, tip, süre dk, süre tipi, kalite modu]
const ROTALAR = [
    [["Talaşlı İmalat 3 Eksen 1. Operasyon", "uretim", 30, "parca"], ["Talaşlı İmalat 3 Eksen 2. Operasyon", "uretim", 30, "parca"],
     ["Ara Kalite", "kalite", 0, null, "numune"], ["Tesviye", "uretim", 10, "toplam"], ["Son Kontrol", "kalite", 0, null, "tam"]],
    [["Üretime Hazırlık Operasyonu", "uretim", 30, "parca"], ["Talaşlı İmalat 3 Eksen 1. Operasyon", "uretim", 25, "parca"],
     ["Talaşlı İmalat 3 Eksen 2. Operasyon", "uretim", 20, "parca"], ["Ara Kalite", "kalite", 0, null, "numune"], ["Kaplama", "fason", 0],
     ["Giriş Kalite", "kalite", 0, null, "tam"], ["Lazer Markalama", "uretim", 10, "toplam"], ["Son Kontrol", "kalite", 0, null, "tam"]],
    [["Torna 1. Operasyon", "uretim", 12, "parca"], ["Torna 2. Operasyon", "uretim", 8, "parca"], ["Ara Kalite", "kalite", 0, null, "numune"],
     ["Talaşlı İmalat 5 Eksen 1. Operasyon", "uretim", 45, "parca"], ["Tesviye", "uretim", 10, "toplam"], ["Son Kontrol", "kalite", 0, null, "tam"]],
];

// Kalite adımının hangi operasyonun parçalarını kontrol ettiği: kendinden önceki ilk kalite-dışı adım
const oncekiIsAdimi = (adimlar, i) => { for (let k = i - 1; k >= 0; k--) if (adimlar[k].tip !== "kalite") return k; return 0; };

function akisOrnekVeri() {
    const liste = [];
    let no = 10350;
    HOLLER.forEach((hol, holIdx) => {
        const test = hol.ad === "Sistem Test Holü";
        const sayilar = test ? { aktif: 8, bekleyen: 5, tamamlandi: 8 } : { aktif: rsayi(3, 7), bekleyen: rsayi(1, 4), tamamlandi: rsayi(2, 5) };
        Object.entries(sayilar).forEach(([durum, n]) => {
            for (let i = 0; i < n; i++) liste.push(isEmriUret(`İE-2026-${no--}`, holIdx, durum, test, i));
        });
    });
    return liste;
}

function isEmriUret(no, holIdx, durum, test, sira) {
    const rota = test && durum === "aktif" ? ROTALAR[sira % 3] : rsec(ROTALAR);
    const hedef = test && durum === "aktif" ? rsec([10, 20, 40]) : rsec([1, 5, 12, 15, 20, 40, 100]);
    const siparis = test ? rsec(["TEST-SIP-001", "TEST-SIP-002", "TEST-KALITE", "TEST-BOLME"]) : rsec(SIPARISLER).no;
    const teslimGun = durum === "tamamlandi" ? -rsayi(5, 60) : rsayi(-10, 60);
    const wo = {
        id: no.replace(/\W/g, "").toLowerCase(), no, holIdx, durum, siparis,
        urunNo: test ? `TEST-${pad(rsayi(1, 99), 3)}` : `PRC-${rsayi(1000, 9999)}`, parca: parcaAdi(),
        musteri: test ? "Deneme Müşterisi" : rsec(MUSTERILER).ad,
        kalem: rsayi(1, 6), hedef, hammadde: durum === "bekleyen" ? 0 : hedef,
        teslim: rnd() < .25 ? null : SIMDI() + teslimGun * GUN,
        adimlar: rota.map(([ad, tip, sureDk, sureTip, kaliteMod]) => ({
            ad, tip, sureDk, sureTip: sureTip || "parca",
            hol: tip === "fason" ? -1 : rnd() < .15 ? rsayi(0, 3) : null,
            tezgah: tip === "uretim" && rnd() < .4 ? rsec(TEZGAHLAR).kod : null,
            ...(tip === "kalite" ? { kaliteMod, kaynakAdim: null } : {}),
        })),
        kartlar: [], gecmis: [],
    };
    wo.adimlar.forEach((a, i) => { if (a.tip === "kalite") a.kaynakAdim = oncekiIsAdimi(wo.adimlar, i); });

    const parti = `STOK-${no}-1`, operator = () => rsec(PERSONEL.filter(p => p.rol === "operator-web")).ad;
    const olay = (onceDk, tur, metin, adet, planDisi = false) =>
        wo.gecmis.push({ zaman: SIMDI() - onceDk * DK, tur, metin, adet, planDisi, kisi: rsec(PERSONEL).ad });
    const kart = (adim, adet, durum, ek = {}) => { const k = { ...yeniKartNesnesi(adim, adet, durum, parti), kisi: operator(), ...ek }; wo.kartlar.push(k); return k; };

    if (durum === "bekleyen") {
        if (rnd() < .5) kart(0, hedef, "hazir", { not: "Üretime hazır — ilk parti (otomatik)", kisi: null });
    } else if (durum === "tamamlandi") {
        kart(rota.length - 1, hedef, "tamamlandi", { kaliteSonuc: "Onaylandı", kaliteAdi: rota[rota.length - 1][0], kaliteTam: true, kaliteZaman: SIMDI() - rsayi(2, 30) * GUN });
        olay(rsayi(2000, 20000), "tamamla", `Tamamlanan adet · ${rota[rota.length - 1][0]}`, hedef);
    } else {
        const ilkTezgah = wo.adimlar[0].tezgah || rsec(TEZGAHLAR).kod;
        if (!test) {
            const ilerleyen = Math.max(1, Math.floor(hedef * rnd() * .6));
            if (hedef - ilerleyen > 0) kart(0, hedef - ilerleyen, "uretimde", { tezgah: ilkTezgah });
            kart(1, ilerleyen, rsec(["hazir", "uretimde", "tamamlandi"]));
            olay(rsayi(5, 3000), "tasi", `Kart taşındı · ${rota[0][0]} → ${rota[1][0]}`, ilerleyen);
        } else {
            // Test holü: kalite senaryolarını gösteren dolu bir tahta
            const q = wo.adimlar.findIndex(a => a.kaliteMod === "numune"), k = wo.adimlar[q].kaynakAdim;
            const qAd = wo.adimlar[q].ad, kAd = wo.adimlar[k].ad, tz = wo.adimlar[k].tezgah || rsec(TEZGAHLAR).kod;
            kart(0, Math.floor(hedef * .4), "tamamlandi", { tezgah: ilkTezgah });
            kart(0, Math.floor(hedef * .3), "uretimde", { tezgah: ilkTezgah, not: "Üretime hazır — ilk deneme partisi" });
            kart(0, 1, "hurda", { tezgah: ilkTezgah, kaliteSonuc: null });
            const ana = kart(k, Math.max(1, Math.floor(hedef * .2)), "tamamlandi", { tezgah: tz });
            kart(k, 1, "uretimde", { tezgah: tz, kokKart: ana.id, kk: { asama: "bekliyor", hedef: q, tam: false, onIslem: null, gonderen: operator(), zaman: SIMDI() - 40 * DK, tezgahBekliyor: sira % 2 === 0 } });
            if (sira % 2 === 0) kart(k, 1, "uretimde", { tezgah: tz, kokKart: ana.id, kk: { asama: "inceleniyor", hedef: q, tam: false, onIslem: "Tesviye", gonderen: operator(), zaman: SIMDI() - 3 * SA } });
            kart(k, 1, "tamamlandi", { tezgah: tz, kokKart: ana.id, kaliteSonuc: "Onaylandı", kaliteAdi: qAd, kaliteTam: false, kaliteZaman: SIMDI() - 5 * SA });
            kart(k, 1, "uretimde", { tezgah: tz, kokKart: ana.id, kaliteSonuc: "Onaylandı", kaliteAdi: qAd, kaliteTam: false, kaliteZaman: SIMDI() - 20 * DK,
                kk: { asama: "sonuclandi", sonuc: "Onaylandı", hedef: q, tam: false, onIslem: null, gonderen: operator(), zaman: SIMDI() - 2 * SA } });
            if (sira % 2 === 0) kart(k, 1, "uretimde", { tezgah: tz, kokKart: ana.id, kaliteSonuc: "Yeniden işlem", kaliteAdi: qAd, kaliteTam: false, kaliteZaman: SIMDI() - 2 * SA,
                kk: { asama: "sonuclandi", sonuc: "Yeniden işlem", hedef: q, tam: false, onIslem: null, gonderen: operator(), zaman: SIMDI() - 4 * SA } });
            if (sira % 3 === 0) kart(k, 1, "hurda", { tezgah: tz, kokKart: ana.id, kaliteSonuc: "Hurda", kaliteAdi: qAd, kaliteTam: false, kaliteZaman: SIMDI() - 30 * DK,
                kk: { asama: "sonuclandi", sonuc: "Hurda", hedef: q, tam: false, onIslem: null, gonderen: operator(), zaman: SIMDI() - 3 * SA } });
            olay(30, "kalite", `Kaliteye gönderildi · ${kAd} → ${qAd} · 1 adet`, 1);
            olay(300, "kalite", `Kalite onaylandı · ${kAd} · 1 adet`, 1);
            olay(900, "fire", `Fire eklendi · ${rota[0][0]} · 1 adet hurdaya ayrıldı`, 1, true);
        }
    }
    wo.gecmis.sort((a, b) => b.zaman - a.zaman);
    return wo;
}

function yeniKartNesnesi(adim, adet, durum, parti, not = null, tezgah = null) {
    return { id: kartId(), adim, adet, durum, tezgah, kisi: null, planDisi: false, neden: null, parti, kaynak: null,
        olusturan: KULLANICI.ad, zaman: SIMDI(), not, kk: null, kaliteSonuc: null, kaliteZaman: null, kaliteAdi: null, kaliteTam: false, kokKart: null };
}

// ---- Yükle / kaydet ----
let IS_EMIRLERI = (() => {
    try { const k = JSON.parse(localStorage.getItem(AKIS_ANAHTAR)); if (Array.isArray(k) && k.length) return k; } catch (e) { /* bozuksa yeniden üret */ }
    return akisOrnekVeri();
})();
function akisKaydet() { try { localStorage.setItem(AKIS_ANAHTAR, JSON.stringify(IS_EMIRLERI)); } catch (e) { /* dosyadan açınca kapalı olabilir */ } }
function akisSifirla() { localStorage.removeItem(AKIS_ANAHTAR); DENETIM_ISTEKLERI = []; denetimKaydet(); IS_EMIRLERI = akisOrnekVeri(); testIsEmriEkle(); akisKaydet(); sayfayiAc(); bildir("Örnek veri sıfırlandı", "basari"); }
const woBul = id => IS_EMIRLERI.find(w => w.id === id);
const kartBul = (wo, id) => wo.kartlar.find(k => k.id === id);

// ---- Sabit test iş emri (Hol-1, listede en üstte): toplu "Tesviyeye gönder" denemesi için ----
// Örnek veriden bağımsızdır; localStorage'da yoksa eklenir (mevcut veri silinmez).
const TEST_IE_NO = "İE-2026-TEST-TESVIYE";
const TEST_IE_ROTA = [
    ["Üretime Hazırlık Operasyonu", "uretim", 30, "parca"], ["Torna 1. Operasyon", "uretim", 12, "parca"],
    ["Talaşlı İmalat 5 Eksen 2. Operasyon", "uretim", 45, "parca"], ["Üretim Kontrol", "kalite", 0, null, "numune"],
    ["Tesviye", "uretim", 10, "toplam"], ["Tesviye Kontrol", "kalite", 0, null, "numune"],
    ["Alt Yüklenici Kaplama", "fason", 0], ["Alt Yüklenici Boya", "fason", 0], ["Giriş Kalite", "kalite", 0, null, "tam"],
    ["Helicoil", "uretim", 10, "toplam"], ["Mekanik Montaj", "uretim", 15, "toplam"], ["Son Kontrol", "kalite", 0, null, "tam"],
];
function testIsEmriUret() {
    const no = TEST_IE_NO, hedef = 100;
    const wo = {
        id: no.replace(/\W/g, "").toLowerCase(), no, holIdx: 0, durum: "aktif", sabit: true, siparis: "TEST-SIP-001",
        urunNo: "TEST-500", parca: "Aslan Parçası", musteri: "Deneme Müşterisi",
        kalem: 1, hedef, hammadde: hedef, teslim: SIMDI() + 14 * GUN,
        adimlar: TEST_IE_ROTA.map(([ad, tip, sureDk, sureTip, kaliteMod]) => ({
            ad, tip, sureDk, sureTip: sureTip || "parca", hol: tip === "fason" ? -1 : null, tezgah: null,
            ...(tip === "kalite" ? { kaliteMod, kaynakAdim: null } : {}),
        })),
        kartlar: [], gecmis: [],
    };
    wo.adimlar.forEach((a, i) => { if (a.tip === "kalite") a.kaynakAdim = oncekiIsAdimi(wo.adimlar, i); });
    wo.kartlar.push(yeniKartNesnesi(0, hedef, "hazir", `STOK-${no}-1`, "Üretime hazır — ilk parti"));
    return wo;
}
function testIsEmriEkle() {
    const wo = testIsEmriUret(), eski = IS_EMIRLERI.find(w => w.id === wo.id);
    if (eski) {   // kayıtlı eski sürüm: hedef / hammadde / parça adı güncellenir; hiç dokunulmamışsa ilk kart da yeni hedefe çekilir
        if (eski.hedef === wo.hedef && eski.parca === wo.parca) return;
        const dokunulmamis = !eski.gecmis.length && eski.kartlar.length === 1 && eski.kartlar[0].adim === 0;
        Object.assign(eski, { hedef: wo.hedef, hammadde: wo.hammadde, parca: wo.parca });
        if (dokunulmamis) eski.kartlar[0].adet = wo.hedef;
        return akisKaydet();
    }
    IS_EMIRLERI.unshift(wo);
    akisKaydet();
}
testIsEmriEkle();

// =====================================================================
// HESAPLAR
// =====================================================================
const adimAdi = (wo, i) => wo.adimlar[i]?.ad ?? "?";
const numuneAdimi = a => a.tip === "kalite" && a.kaliteMod === "numune";
const aktifKart = k => k.durum !== "hurda";

function woHesap(wo) {
    const son = wo.adimlar.length - 1;
    const sonBiten = k => k.adim === son && k.durum === "tamamlandi" && !k.kk;
    const uretilen = wo.kartlar.filter(sonBiten).reduce((t, k) => t + k.adet, 0);
    const islemde = wo.kartlar.filter(k => aktifKart(k) && !sonBiten(k)).reduce((t, k) => t + k.adet, 0);
    const fire = wo.kartlar.filter(k => k.durum === "hurda").reduce((t, k) => t + k.adet, 0);
    let kalanDk = 0;
    wo.adimlar.forEach((a, i) => {
        if (a.tip !== "uretim" || !a.sureDk) return;
        const gecmis = wo.kartlar.filter(k => aktifKart(k) && (k.adim > i || (k.adim === i && k.durum === "tamamlandi"))).reduce((t, k) => t + k.adet, 0);
        const kalan = Math.max(0, wo.hedef - fire - gecmis);
        kalanDk += a.sureTip === "toplam" ? (kalan ? a.sureDk : 0) : kalan * a.sureDk;
    });
    const numuneler = wo.kartlar.filter(k => k.kk || k.kaliteSonuc);
    const gecikmeGun = wo.teslim && wo.durum !== "tamamlandi" ? Math.floor((SIMDI() - wo.teslim) / GUN) : 0;
    return { uretilen, islemde, fire, kalanDk, ilerleme: wo.hedef ? Math.min(100, Math.round(uretilen / wo.hedef * 100)) : 0,
        gecikmeGun, gecikti: gecikmeGun > 0, tahmini: SIMDI() + kalanDk * DK,
        kaliteOnay: numuneler.filter(k => k.kaliteSonuc === "Onaylandı").length, kaliteToplam: numuneler.length };
}
function adimSayilari(wo, i) {
    const k = wo.kartlar.filter(x => x.adim === i && aktifKart(x));
    return { toplam: k.reduce((t, x) => t + x.adet, 0), biten: k.filter(x => x.durum === "tamamlandi" && !x.kk).reduce((t, x) => t + x.adet, 0) };
}
function sonIslem(wo) {
    const g = wo.gecmis[0];
    if (!g) return { etiket: "İŞLEM YOK", sinif: "gri", yazi: "Hareket kaydı yok" };
    const fark = SIMDI() - g.zaman;
    const etiket = fark < SA ? ["CANLI", "yesil"] : fark < GUN ? ["BUGÜN", "mavi"] : fark < 4 * GUN ? ["DURAKLADI", "turuncu"] : ["DURGUN", "gri"];
    return { etiket: etiket[0], sinif: etiket[1], yazi: `${neZamanOnce(g.zaman)} · ${g.metin.split(" · ")[1] || g.metin}` };
}
function neZamanOnce(t) {
    const f = SIMDI() - t;
    if (f < DK) return "az önce";
    if (f < SA) return `${Math.floor(f / DK)} dk önce`;
    if (f < GUN) return `${Math.floor(f / SA)} sa önce`;
    return `${Math.floor(f / GUN)} gün önce`;
}
function sureYaz(dk) {
    if (!dk) return "—";
    if (dk >= 1440) { const g = Math.floor(dk / 1440), s = Math.round((dk % 1440) / 60); return `${g} gün${s ? ` ${s} saat` : ""}`; }
    const s = Math.floor(dk / 60), d = Math.round(dk % 60);
    return s ? `${s} saat${d ? ` ${d} dk` : ""}` : `${d} dk`;
}
const tarihSaat = t => { const d = new Date(t); return `${tarihNokta(d)} ${saatYaz(d)}`; };

// Bir operasyondan numune gönderilirken önerilen kalite adımı:
// önce bu operasyonu kaynak alan kalite adımı (planlı), yoksa sonraki ilk kalite adımı.
function kaliteHedefOner(wo, adim) {
    const planli = wo.adimlar.findIndex(a => a.tip === "kalite" && a.kaynakAdim === adim);
    if (planli >= 0) return { hedef: planli, planli: true };
    const sonraki = wo.adimlar.findIndex((a, i) => i > adim && a.tip === "kalite");
    return { hedef: sonraki >= 0 ? sonraki : wo.adimlar.findIndex(a => a.tip === "kalite"), planli: false };
}

// =====================================================================
// TEZGAH ETİKETİ KURALLARI (Sorun A4)
// Kart başka operasyona geçtiğinde tezgah etiketinin ne olacağı:
// =====================================================================
const TEZGAH_KURALLARI = [
    ["İleri taşıma (normal akış)", "Hedef operasyonun planlı tezgahını alır; plan yoksa boş kalır. Önceki tezgah kart geçmişinde saklanır."],
    ["Kaliteye gönderme (numune)", "Değişmez. Numune kaynak operasyonda kalır, kaynak tezgahın etiketini taşır."],
    ["Kaliteden dönüş (onay / yeniden işlem)", "Değişmez. Parça o tezgahta üretildiği için kaynak tezgah korunur."],
    ["Geri taşıma — sayım düzeltmesi", "Değişmez. Kart yanlış yerdeydi; sadece yeri düzeltilir."],
    ["Geri taşıma — yeniden işlem", "Değişmez. Kim yeniden işleyecekse kart penceresinden yeniden atanır."],
];

// =====================================================================
// KART İŞLEMLERİ — her işlem geçmişe kayıt düşer ve veriyi kaydeder.
// Başarısız işlemler false döner (ekran mesajı bildir() ile gösterilir).
// =====================================================================
function olayEkle(wo, tur, metin, adet, planDisi = false) {
    wo.gecmis.unshift({ zaman: SIMDI(), tur, metin, adet, planDisi, kisi: KULLANICI.ad });
    if (wo.durum === "bekleyen" && tur !== "rota") wo.durum = "aktif";
    akisKaydet();
    return true;
}
const hata = mesaj => { bildir(mesaj); return false; };

// ---- Kilit: iş Tesviye'ye gönderilince Tesviye'den önceki bütün operasyonlar ve iş emrinin düzenlenmesi kilitlenir ----
// wo.kilit = { adim: <Tesviye adımı>, zaman, kisi } · Kilidi sadece denetimci açar (woKilitAc).
const KILIT_MESAJ = "🔒 Bu kısım kilitli: iş Tesviye'ye gönderildi. Değişiklik için “Denetimciyi çağır”.";
const woKilitli = wo => !!wo.kilit;
const kilitliAdim = (wo, i) => !!wo.kilit && i < wo.kilit.adim;
const kilitAcik = (wo, adim) => kilitliAdim(wo, adim) ? hata(KILIT_MESAJ) : true;
const woDuzenlenebilir = wo => woKilitli(wo) ? hata("🔒 İş emri kilitli (Tesviye'ye gönderildi); düzenleme yetkisi yok. “Denetimciyi çağır” ile isteyin.") : true;

function kartOlustur(wo, adim, adet) {
    if (!kilitAcik(wo, adim)) return false;
    adet = Math.floor(+adet);
    if (!(adet > 0)) return hata("Geçerli bir adet girin");
    const k = yeniKartNesnesi(adim, adet, "hazir", `STOK-${wo.no}-1`, null, wo.adimlar[adim].tezgah);
    wo.kartlar.push(k);
    olayEkle(wo, "olustur", `Kart oluşturuldu · ${adimAdi(wo, adim)} · ${adet} adet · #${k.id}`, adet);
    return k;
}

function kartBol(wo, kart, ayrilan) {
    if (!kilitAcik(wo, kart.adim)) return false;
    ayrilan = Math.floor(+ayrilan);
    if (!(ayrilan > 0 && ayrilan < kart.adet)) return hata(`1 ile ${kart.adet - 1} arasında bir adet girin`);
    const yeni = { ...kart, id: kartId(), adet: ayrilan, zaman: SIMDI(), olusturan: KULLANICI.ad, not: null, kk: kart.kk ? { ...kart.kk } : null };
    kart.adet -= ayrilan;
    wo.kartlar.push(yeni);
    olayEkle(wo, "bol", `Kart bölündü · ${adimAdi(wo, kart.adim)} · ${kart.adet} + ${ayrilan} adet · #${kart.id}`, ayrilan);
    return yeni;
}

const ayniGrup = (a, b) => a.adim === b.adim && a.durum === b.durum && !a.kk && !b.kk && a.kaliteSonuc === b.kaliteSonuc;
const birlesebilir = (a, b) => a !== b && a.adim === b.adim && !a.kk && !b.kk && a.durum !== "hurda" && b.durum !== "hurda";

// Kaynak kartı hedef karta katar. Birleşen kart, HEDEF kartın durumunu ve tezgahını alır.
function kartBirlestirIle(wo, kaynak, hedef) {
    if (kaynak && !kilitAcik(wo, kaynak.adim)) return false;
    if (!kaynak || !hedef || !birlesebilir(kaynak, hedef)) return hata("Bu iki kart birleştirilemez (aynı adımda olmalı, kalitede veya hurda olmamalı)");
    const onayliNumune = kaynak.kaliteSonuc === "Onaylandı" && kaynak.kokKart === hedef.id;
    hedef.adet += kaynak.adet;
    wo.kartlar = wo.kartlar.filter(k => k !== kaynak);
    // Ana karttan ayrılmış başka numuneler bu karta bağlıysa bağ korunur
    wo.kartlar.forEach(k => { if (k.kokKart === kaynak.id) k.kokKart = hedef.id; });
    return olayEkle(wo, "birlestir", onayliNumune
        ? `Onaylı numune ana karta katıldı · ${adimAdi(wo, hedef.adim)} · #${kaynak.id} → #${hedef.id} · ${hedef.adet} adet`
        : `Kart birleştirildi · ${adimAdi(wo, hedef.adim)} · #${kaynak.id} → #${hedef.id} · ${hedef.adet} adet`, hedef.adet);
}

// Onaylanan numune → ayrıldığı ana karta geri döner
function numuneAnayaKat(wo, numune) {
    const ana = numune.kokKart && kartBul(wo, numune.kokKart);
    if (!ana) return hata("Ana kart bulunamadı (silinmiş ya da kartın tamamı gönderilmiş). Birleştir ile başka bir kart seçebilirsiniz.");
    if (ana.adim !== numune.adim) return hata("Ana kart başka bir adıma taşınmış. Birleştir ile aynı adımdaki bir kart seçin.");
    return kartBirlestirIle(wo, numune, ana);
}
const anaKart = (wo, k) => (k.kokKart && kartBul(wo, k.kokKart)) || null;
const bagliNumuneler = (wo, k) => wo.kartlar.filter(x => x.kokKart === k.id && (x.kk || x.kaliteSonuc === "Onaylandı"));
const teslimBekliyor = k => !!(k.kk && k.kk.asama === "sonuclandi");   // sonucu girildi, kalitede bekliyor
function kartBirlestir(wo, kart) {
    if (!kilitAcik(wo, kart.adim)) return false;
    if (kart.kk) return hata("Kalitedeki numune birleştirilemez");
    const digerleri = wo.kartlar.filter(k => k !== kart && ayniGrup(k, kart));
    if (!digerleri.length) return hata("Bu adımda aynı durumda birleştirilecek başka kart yok");
    digerleri.forEach(k => { kart.adet += k.adet; });
    wo.kartlar = wo.kartlar.filter(k => !digerleri.includes(k));
    return olayEkle(wo, "birlestir", `Kart birleştirildi · ${adimAdi(wo, kart.adim)} · ${digerleri.length + 1} kart → ${kart.adet} adet · #${kart.id}`, kart.adet);
}

const DURUM_SIRASI = ["hazir", "uretimde", "tamamlandi"];
const DURUM_YAZI = { hazir: "Üretime hazır", uretimde: "Üretimde", tamamlandi: "Tamamlandı", hurda: "Hurda" };
function kartDurum(wo, kart, durum) {
    if (kart.durum === durum) return true;
    if (!kilitAcik(wo, kart.adim)) return false;
    if (kart.kk) return hata("Numune kalitede; durumu kalite sonucu belirler");
    if (kart.durum === "hurda") return hata("Hurdaya ayrılmış kartın durumu değiştirilemez");
    const eski = kart.durum;
    kart.durum = durum;
    olayEkle(wo, durum === "tamamlandi" ? "tamamla" : "durum",
        `${durum === "tamamlandi" ? "Tamamlanan adet" : "Durum değişti"} · ${adimAdi(wo, kart.adim)} · ${DURUM_YAZI[eski]} → ${DURUM_YAZI[durum]} · #${kart.id}`, kart.adet);
    return woDurumGuncelle(wo);
}

// İleri taşımada atlanan adımlar: numune modundaki kalite adımları sayılmaz (Sorun A5)
function atlananAdimlar(wo, kaynak, hedef) {
    return wo.adimlar.slice(kaynak + 1, hedef).filter(a => !numuneAdimi(a)).map(a => a.ad);
}

// İleri taşımanın ortak kısmı (kartTasi ve tesviyeyeGonder): tezgah kuralı, kişi/kalite sıfırlanır, "Üretime hazır".
// kaynakAd verilirse plan dışı bilgisi de temizlenir (kural gereği plan içi geçiş).
function ileriTasimaUygula(kart, hedefA, kaynakAd) {
    kart.oncekiTezgah = kart.tezgah;
    kart.tezgah = hedefA.tezgah || null;          // kural: ileri taşıma
    kart.kisi = null;
    kart.kaliteSonuc = null;
    kart.durum = "hazir";
    if (kaynakAd) { kart.planDisi = false; kart.neden = null; kart.kaynak = kaynakAd; kart.teslimAlindi = false; }
}

// geriSecenek: "duzeltme" | "yeniden" | "tamamlandi"  (geri taşımada zorunlu — Sorun A3)
// Geri taşımada geriSecenek: "geri" (ekran bunu kullanır; sebep zorunlu, kart PLAN DIŞI olur,
// durumu ve tezgahı korunur) — eski seçenekler "duzeltme" | "yeniden" | "tamamlandi" de çalışır.
function kartTasi(wo, kart, hedefAdim, geriSecenek, sebep) {
    hedefAdim = +hedefAdim;
    if (hedefAdim === kart.adim) return true;
    if (!kilitAcik(wo, kart.adim) || !kilitAcik(wo, hedefAdim)) return false;
    if (kart.kk) return hata("Numune kalitede. Önce kalite sonucunu girin; sonuç girilince kart kendiliğinden döner.");
    if (kart.durum === "hurda") return hata("Hurda kart taşınamaz");
    const hedefA = wo.adimlar[hedefAdim], kaynakAd = adimAdi(wo, kart.adim);
    if (numuneAdimi(hedefA)) return hata(`"${hedefA.ad}" numune ile çalışır; kartı sürüklemek yerine "Kaliteye gönder" kullanın.`);

    if (hedefAdim > kart.adim) {
        const izinli = sonrakiAdim(wo, kart.adim);
        if (hedefAdim !== izinli) {
            const numuneVar = wo.adimlar.slice(kart.adim + 1, izinli).some(numuneAdimi);
            return hata(`Adım atlanamaz. ${adimAdi(wo, kart.adim)} sonrası sadece “${adimAdi(wo, izinli)}”${numuneVar ? " ya da Kaliteye gönder" : ""}.`);
        }
        if (tesviyeAdimi(hedefA)) return hata("Tesviye'ye kart tek tek taşınmaz; sütundaki bütün kartlar tek kart olarak gider (Hepsini Tesviyeye Gönder).");
        const atlanan = atlananAdimlar(wo, kart.adim, hedefAdim);
        kart.planDisi = atlanan.length > 0 || kart.durum !== "tamamlandi";
        kart.neden = atlanan.length ? `Adım atlama: ${atlanan.join(", ")}` : kart.durum !== "tamamlandi" ? "Bitmeden taşındı" : null;
        ileriTasimaUygula(kart, hedefA);
        if (hedefA.tip === "kalite") { kart.durum = "uretimde"; kart.kk = { asama: "bekliyor", hedef: hedefAdim, tam: true, onIslem: null, gonderen: KULLANICI.ad, zaman: SIMDI() }; }
    } else {
        if (!geriSecenek) return "soru";               // ekran gerekçe sorsun
        if (geriSecenek === "geri") {
            const yazi = String(sebep || "").trim();
            if (!yazi) return hata("Geri dönme sebebini yazın");
            kart.planDisi = true; kart.neden = `Geri dönüş: ${yazi}`;   // durum ve tezgah korunur
        } else {
            kart.planDisi = geriSecenek === "yeniden";
            kart.neden = { duzeltme: "Sayım düzeltmesi", yeniden: "Yeniden işlem", tamamlandi: "Geri alındı (iş bitmiş)" }[geriSecenek];
            if (geriSecenek === "yeniden") kart.durum = "hazir";
            if (geriSecenek === "tamamlandi") kart.durum = "tamamlandi";
        }
    }
    kart.adim = hedefAdim; kart.kaynak = kaynakAd; kart.teslimAlindi = false;
    olayEkle(wo, "tasi", `Kart taşındı · ${kaynakAd} → ${hedefA.ad} · ${kart.adet} adet · #${kart.id}${kart.neden ? ` (${kart.neden})` : ""}`, kart.adet, kart.planDisi);
    return woDurumGuncelle(wo);
}

// İleri taşımada izin verilen TEK adım: sıradaki adım (numune kalite adımları "Kaliteye gönder" ile
// kullanıldığı için sayılmaz). Böylece ara kalite / tesviye gibi adımlar atlanamaz.
function sonrakiAdim(wo, adim) {
    let h = adim + 1;
    while (h < wo.adimlar.length && numuneAdimi(wo.adimlar[h])) h++;
    return h < wo.adimlar.length ? h : -1;
}

// =====================================================================
// TESVİYE'YE GEÇİŞ — tek kural, tek giriş noktası: tesviyeyeGonder()
// (sütundaki toplu düğme, sürükle-bırak, kart penceresindeki "Taşı" hepsi buraya gelir;
//  kartTasi() Tesviye'ye doğrudan ileri taşımayı reddeder)
//   1. Sadece sıradaki adımı Tesviye olan operasyondan gelinir; önceki operasyonlarda
//      hurda olmayan kart varsa geçiş yasak.
//   2. Kaynaktaki hurda olmayan bütün kartlar Tesviye'de TEK kart olur (adet toplam, ilk kartın partisi).
//   3. Kaynakta "Üretime hazır" ya da "Üretimde" kart varsa geçiş yasak: sadece bitmiş iş gider.
//      Geçiş plan içidir (plan dışı işaretlenmez); Tesviye'de "Üretime hazır" başlar.
//   Kalitede bekleyen / teslim alınmamış numune varsa geçiş yasak.
//   Kaynakta birden fazla (hepsi tamamlanmış) kart varsa birleştirme onayı ister ("soru").
// =====================================================================
const tesviyeAdimi = a => !!a && a.tip === "uretim" && a.ad === "Tesviye";

// kaynakAdim'dan sonraki ilk Tesviye adımı ve oraya girişin yapılabileceği tek operasyon
function tesviyeKaynagi(wo, kaynakAdim) {
    const t = wo.adimlar.findIndex((a, j) => j > kaynakAdim && tesviyeAdimi(a));
    if (t < 0) return { tesviye: -1, kaynak: -1 };
    let j = t - 1;
    while (j >= 0 && numuneAdimi(wo.adimlar[j])) j--;
    return { tesviye: t, kaynak: j };
}

// Düğme ve tesviyeyeGonder() aynı hesabı kullanır
function tesviyeDurumu(wo, kaynakAdim) {
    const hedef = sonrakiAdim(wo, kaynakAdim);
    const kartlar = wo.kartlar.filter(k => k.adim === kaynakAdim && aktifKart(k) && !k.kk);
    const bitmemis = kartlar.filter(k => k.durum !== "tamamlandi");
    const adet = kartlar.reduce((t, k) => t + k.adet, 0);
    const engeller = [];
    if (!tesviyeAdimi(wo.adimlar[hedef]) || numuneAdimi(wo.adimlar[kaynakAdim])) {   // numune kalite sütunu kaynak olamaz
        const { kaynak } = tesviyeKaynagi(wo, kaynakAdim);
        engeller.push(kaynak >= 0 ? `Adım atlanamaz. Tesviye'ye sadece #${kaynak + 1} ${adimAdi(wo, kaynak)} sütunundan geçilir`
                                  : "Bu operasyondan sonra Tesviye adımı yok");
    }
    if (!kartlar.length) engeller.push("Gönderilecek kart yok");
    if (wo.kartlar.some(k => k.adim < kaynakAdim && aktifKart(k))) engeller.push("Önceki operasyonlarda bitmemiş parça var");
    if (bitmemis.length) engeller.push(`Bu operasyonda bitmemiş kart var (${bitmemis.length} kart · ${bitmemis.reduce((t, k) => t + k.adet, 0)} adet)`);
    if (wo.kartlar.some(k => k.adim === kaynakAdim && k.kk)) engeller.push("Kalitede bekleyen numune var");
    return { hedef, kartlar, bitmemis, adet, engeller, bolunmus: kartlar.length > 1 };
}

function tesviyeyeGonder(wo, kaynakAdim, onaylandi = false) {
    kaynakAdim = +kaynakAdim;
    if (!kilitAcik(wo, kaynakAdim)) return false;
    const { hedef, kartlar, adet, engeller, bolunmus } = tesviyeDurumu(wo, kaynakAdim);
    if (engeller.length) return hata(engeller.join(" · "));
    if (!onaylandi) return "soru";      // ekran onay penceresini açsın (gönderim önceki operasyonları kilitler)
    const ana = kartlar[0], digerleri = kartlar.slice(1);
    const kaynakAd = adimAdi(wo, kaynakAdim), hedefA = wo.adimlar[hedef];
    const partiler = [...new Set(kartlar.map(k => k.parti))];
    // Tek kart (ilk kart; adet toplam, parti korunur) — buraya sadece hepsi "Tamamlandı" iken gelinir
    ana.adet = adet;
    wo.kartlar = wo.kartlar.filter(k => !digerleri.includes(k));
    wo.kartlar.forEach(k => { if (digerleri.some(d => d.id === k.kokKart)) k.kokKart = ana.id; });   // numune bağları korunur
    if (partiler.length > 1) ana.not = `Birleşik parti: ${partiler.join(", ")}`;
    // Tesviye'ye ileri taşı: plan içi, "Üretime hazır"
    ileriTasimaUygula(ana, hedefA, kaynakAd);
    ana.adim = hedef;
    // Tesviye'den önceki operasyonlar ve iş emrinin düzenlenmesi kilitlenir (açmak: denetimci)
    wo.kilit = { adim: hedef, zaman: SIMDI(), kisi: KULLANICI.ad };
    olayEkle(wo, "tasi", `Tesviye'ye gönderildi · ${kaynakAd} → ${hedefA.ad} · ${kartlar.length} kart birleşti · ${adet} adet · #${ana.id}`, adet);
    woDurumGuncelle(wo);
    return ana;
}

function kartSonrakiAdim(wo, kart) {
    const hedef = sonrakiAdim(wo, kart.adim);
    if (hedef < 0) return hata("Bu kart son adımda");
    if (tesviyeAdimi(wo.adimlar[hedef])) return tesviyeyeGonder(wo, kart.adim);   // Tesviye kuralı (onay gerekirse "soru")
    if (kart.durum !== "tamamlandi" && !kartDurum(wo, kart, "tamamlandi")) return false;
    return kartTasi(wo, kart, hedef);
}

// ---- Fire: kartın bir kısmını FİRE (HURDA) bölümüne ayırır ----
function fireEkle(wo, kart, n) {
    if (!kilitAcik(wo, kart.adim)) return false;
    n = Math.floor(+n);
    if (kart.kk) return hata("Kalitedeki numune için hurda kararını kalite verir");
    if (!(n > 0 && n <= kart.adet)) return hata(`1 ile ${kart.adet} arasında bir adet girin`);
    let hurda = kart;
    if (n < kart.adet) { kart.adet -= n; hurda = { ...kart, id: kartId(), adet: n, zaman: SIMDI() }; wo.kartlar.push(hurda); }
    hurda.durum = "hurda"; hurda.planDisi = false; hurda.neden = null;
    return olayEkle(wo, "fire", `Fire eklendi · ${adimAdi(wo, kart.adim)} · ${n} adet hurdaya ayrıldı · #${hurda.id}`, n, true);
}

// ---- Kaliteye gönder (Sorun A1, A2) ----
// Kartın "adet" kadarlık kısmı numune olur, kaynak operasyonda KALİTE bölümünde bekler.
// tezgahBekliyor: operatör "tezgah durdu / bekliyor" dediyse talep "Ayar kontrolü" olur;
// kalitede en üstte durur ve karar verilene dek uyarı çerçevesiyle yanıp söner.
function kaliteyeGonder(wo, kart, adet, hedef, onIslem = null, tezgahBekliyor = false) {
    adet = Math.floor(+adet); hedef = +hedef;
    if (!kilitAcik(wo, kart.adim)) return false;
    if (kart.kk) return hata("Bu kart zaten kalitede");
    if (kart.durum === "hurda") return hata("Hurda kart kaliteye gönderilemez");
    if (kart.durum !== "tamamlandi") return hata("Sadece tamamlanan kart kaliteye gönderilebilir");
    if (!(adet > 0 && adet <= kart.adet)) return hata(`1 ile ${kart.adet} arasında bir adet girin`);
    const q = wo.adimlar[hedef];
    if (!q || q.tip !== "kalite") return hata("Geçerli bir kalite adımı seçin");
    let numune = kart;
    if (adet < kart.adet) { numune = kartBol(wo, kart, adet); if (!numune) return false; numune.kokKart = kart.id; }
    else numune.kokKart = null;   // kartın tamamı gönderildi; katılacağı ana kart yok
    const planli = q.kaynakAdim === numune.adim;
    numune.kk = { asama: "bekliyor", hedef, tam: false, onIslem: onIslem || null, gonderen: KULLANICI.ad, zaman: SIMDI(), tezgahBekliyor: !!tezgahBekliyor };
    numune.kaliteSonuc = null; numune.kaliteAdi = q.ad;
    numune.planDisi = !planli; numune.neden = planli ? null : `Plan dışı numune (planlı kaynak: ${adimAdi(wo, q.kaynakAdim)})`;
    olayEkle(wo, "kalite", `Kaliteye gönderildi · ${adimAdi(wo, numune.adim)} → ${q.ad} · ${adet} adet · #${numune.id}${onIslem ? ` · önce ${onIslem}` : ""}${tezgahBekliyor ? " · tezgah bekliyor (ayar kontrolü)" : ""}`, adet, !planli);
    return numune;
}

function kaliteIncele(wo, kart) {
    if (!kart.kk) return hata("Bu kart kalitede değil");
    kart.kk.asama = "inceleniyor";
    return olayEkle(wo, "kalite", `İncelemeye alındı · ${adimAdi(wo, kart.kk.hedef)} · ${kart.adet} adet · #${kart.id}`, kart.adet);
}

// sonuc: "Onaylandı" | "Yeniden işlem" | "Hurda"
// Numunede (ara kalite) her sonuçta kart kalitede bekler ("sonuclandi"):
//   Onay / Yeniden işlem → operatör numuneTeslimAl() ile kendi operasyonuna alır.
//   Hurda → kart hemen hurda sayılır; kalite parçayı hurdaya götürür, operatör bildirimi onaylar.
// %100 kontrolde sonuç hemen uygulanır.
function kaliteSonucVer(wo, kart, sonuc) {
    if (!kart.kk) return hata("Bu kart kalitede değil");
    if (teslimBekliyor(kart)) return hata("Bu numunenin sonucu zaten girildi; operatörün teslim alması bekleniyor");
    const { hedef, tam } = kart.kk, qAd = adimAdi(wo, hedef);
    if (!tam) {
        kart.kk.asama = "sonuclandi"; kart.kk.sonuc = sonuc;
        kart.kaliteSonuc = sonuc; kart.kaliteZaman = SIMDI(); kart.kaliteAdi = qAd; kart.kaliteTam = false;
        if (sonuc === "Hurda") kart.durum = "hurda";
        olayEkle(wo, sonuc === "Hurda" ? "fire" : "kalite", `Kalite sonucu: ${sonuc} · ${qAd} · ${kart.adet} adet · #${kart.id} (${sonuc === "Hurda" ? "kalite hurdaya götürecek" : "teslim alınmayı bekliyor"})`, kart.adet, sonuc !== "Onaylandı");
        return woDurumGuncelle(wo);
    }
    kart.kk = null; kart.kaliteSonuc = sonuc; kart.kaliteZaman = SIMDI(); kart.kaliteAdi = qAd; kart.kaliteTam = tam;
    if (sonuc === "Onaylandı") {
        kart.durum = "tamamlandi"; kart.planDisi = false; kart.neden = null;
    } else if (sonuc === "Hurda") {
        kart.durum = "hurda";
    } else {
        kart.durum = "hazir"; kart.planDisi = true; kart.neden = "Yeniden işlem";
        if (tam) { kart.kaynak = qAd; kart.adim = wo.adimlar[hedef].kaynakAdim ?? oncekiIsAdimi(wo.adimlar, hedef); kart.tezgah = kart.oncekiTezgah || null; }
    }
    olayEkle(wo, sonuc === "Hurda" ? "fire" : "kalite", `Kalite sonucu: ${sonuc} · ${qAd} · ${kart.adet} adet · #${kart.id}`, kart.adet, sonuc !== "Onaylandı");
    return woDurumGuncelle(wo);
}

// Operatör, sonucu girilmiş numuneyi kaliteden teslim alır:
//   Onay → "Tamamlandı" · Yeniden işlem → "Üretime hazır" · Hurda → bildirim görüldü (kart FİRE bölümünde kalır)
function numuneTeslimAl(wo, kart) {
    if (!teslimBekliyor(kart)) return hata("Bu numunenin kalite sonucu henüz girilmedi");
    const { sonuc, hedef } = kart.kk, qAd = adimAdi(wo, hedef);
    kart.kk = null;
    kart.teslimAlindi = true;   // operasyonda "Teslim alındı" etiketi: kaliteden geldiği belli olsun
    if (sonuc === "Onaylandı") { kart.durum = "tamamlandi"; kart.planDisi = false; kart.neden = null; }
    else if (sonuc === "Yeniden işlem") { kart.durum = "hazir"; kart.planDisi = false; kart.neden = null; }   // teslim alınınca etiket kalkar
    olayEkle(wo, "kalite", sonuc === "Hurda"
        ? `Hurda bildirimi görüldü · ${qAd} · ${kart.adet} adet · #${kart.id}`
        : `Numune teslim alındı · ${qAd} → ${adimAdi(wo, kart.adim)} · ${sonuc} · ${kart.adet} adet · #${kart.id}`, kart.adet, sonuc !== "Onaylandı");
    return woDurumGuncelle(wo);
}

function kartSil(wo, kart) {
    if (!kilitAcik(wo, kart.adim)) return false;
    wo.kartlar = wo.kartlar.filter(k => k !== kart);
    return olayEkle(wo, "sil", `Kart silindi · ${adimAdi(wo, kart.adim)} · ${kart.adet} adet · #${kart.id}`, kart.adet, true);
}

function kartAta(wo, kart, alan, deger) {
    if (!kilitAcik(wo, kart.adim)) return false;
    kart[alan] = deger || null;
    return olayEkle(wo, "ata", `${alan === "tezgah" ? "Tezgah" : "Kişi"} atandı · ${adimAdi(wo, kart.adim)} · ${deger || "atama kaldırıldı"} · #${kart.id}`, kart.adet);
}

function woDurumGuncelle(wo) {
    const h = woHesap(wo);
    if (h.uretilen >= wo.hedef - h.fire && h.uretilen > 0 && wo.durum !== "tamamlandi") {
        wo.durum = "tamamlandi";
        olayEkle(wo, "tamamla", `İş emri tamamlandı · ${h.uretilen} adet`, h.uretilen);
        bildir(`${wo.no} tamamlandı`, "basari");
    }
    akisKaydet();
    return true;
}

// ---- Rota düzenleme ----
function rotaDegistir(wo, i, alan, deger) {
    if (!woDuzenlenebilir(wo)) return false;
    const a = wo.adimlar[i];
    if (alan === "ad") a.ad = deger;
    else if (alan === "sureDk") a.sureDk = Math.max(0, +deger || 0);
    else if (alan === "kaynakAdim") a.kaynakAdim = +deger;
    else a[alan] = deger || null;
    return olayEkle(wo, "rota", `Rota güncellendi · ${a.ad}`, null);
}
function rotaAdimEkle(wo, tip = "uretim") {
    if (!woDuzenlenebilir(wo)) return false;
    const a = tip === "kalite"
        ? { ad: "Ara Kalite", tip, sureDk: 0, sureTip: "parca", hol: null, tezgah: null, kaliteMod: "numune", kaynakAdim: oncekiIsAdimi(wo.adimlar, wo.adimlar.length) }
        : { ad: "Tesviye", tip, sureDk: 10, sureTip: "toplam", hol: null, tezgah: null };
    wo.adimlar.push(a);
    return olayEkle(wo, "rota", `Rotaya işlem eklendi · ${a.ad}`, null);
}
function rotaAdimSil(wo, i) {
    if (!woDuzenlenebilir(wo)) return false;
    if (wo.kartlar.some(k => k.adim === i)) return hata("Bu adımda kart var; önce kartları taşıyın");
    if (wo.kartlar.some(k => k.kk && k.kk.hedef === i)) return hata("Bu kalite adımında bekleyen numune var");
    if (wo.adimlar.some(a => a.tip === "kalite" && a.kaynakAdim === i)) return hata("Bir kalite adımı bu operasyonu kaynak alıyor; önce onu değiştirin");
    if (wo.adimlar.length <= 1) return hata("Rotada en az bir işlem kalmalı");
    const ad = wo.adimlar[i].ad;
    wo.adimlar.splice(i, 1);
    const kay = x => (x > i ? x - 1 : x);
    wo.kartlar.forEach(k => { k.adim = kay(k.adim); if (k.kk) k.kk.hedef = kay(k.kk.hedef); });
    wo.adimlar.forEach(a => { if (a.tip === "kalite") a.kaynakAdim = kay(a.kaynakAdim); });
    return olayEkle(wo, "rota", `Rotadan işlem silindi · ${ad}`, null);
}

// ---- İş emri durumu (Hol detayındaki "Durum Güncelle") ----
function woDurumAyarla(wo, durum) {
    if (!woDuzenlenebilir(wo)) return false;
    wo.durum = durum;
    return olayEkle(wo, "durum", `İş emri durumu güncellendi · ${durum}`, null);
}

// =====================================================================
// DENETİMCİ ÇAĞRISI
// Operatör akış tahtasından "Denetimciyi çağır" der; istek DENETIM_ISTEKLERI'ne düşer (localStorage).
// Denetimci ekranı (#denetim) ve üst çubuktaki zil bu listeyi gösterir; aynı tarayıcıdaki diğer açık
// sekmelere "storage" olayıyla anında bildirim düşer (akis.js).
//   istek: { id, woId, woNo, holIdx, kisi, sebep, aciklama, zaman, durum: "yeni" | "goruldu" | "cozuldu", cozen, cozumZaman }
// =====================================================================
const DENETIM_ANAHTAR = "planflow-klon-denetim-v1";
const DENETIM_SEBEPLERI = ["Kalite / ölçü problemi", "Yanlış operasyona gönderildi", "Adet / kart hatası",
    "Kilitli işlemde düzeltme gerekiyor", "Tezgah arızası", "Malzeme / hammadde eksik", "Diğer"];
let DENETIM_ISTEKLERI = [];
function denetimKaydet() { try { localStorage.setItem(DENETIM_ANAHTAR, JSON.stringify(DENETIM_ISTEKLERI)); } catch (e) { /* dosyadan açınca kapalı olabilir */ } }
function denetimYukle() { try { const l = JSON.parse(localStorage.getItem(DENETIM_ANAHTAR)); DENETIM_ISTEKLERI = Array.isArray(l) ? l : []; } catch (e) { DENETIM_ISTEKLERI = []; } }
denetimYukle();
const denetimAcik = i => i.durum !== "cozuldu";
const woDenetimIstegi = wo => DENETIM_ISTEKLERI.find(i => i.woId === wo.id && denetimAcik(i)) || null;

function denetimciCagir(wo, sebep, aciklama) {
    sebep = String(sebep || "").trim(); aciklama = String(aciklama || "").trim();
    if (!sebep && !aciklama) return hata("Bir sebep seçin ya da yazın");
    if (sebep === "Diğer" && !aciklama) return hata("“Diğer” için sebebi yazın");
    const istek = { id: kartId() + kartId(), woId: wo.id, woNo: wo.no, holIdx: wo.holIdx, kisi: KULLANICI.ad,
        sebep: sebep || "Diğer", aciklama, zaman: SIMDI(), durum: "yeni", cozen: null, cozumZaman: null };
    DENETIM_ISTEKLERI.unshift(istek);
    denetimKaydet();
    olayEkle(wo, "denetim", `Denetimci çağrıldı · ${istek.sebep}${aciklama ? ` · “${aciklama}”` : ""}`, null, true);
    return istek;
}
function denetimDurum(id, durum) {
    const istek = DENETIM_ISTEKLERI.find(i => i.id === id);
    if (!istek) return hata("Çağrı bulunamadı");
    istek.durum = durum;
    if (durum === "cozuldu") { istek.cozen = KULLANICI.ad; istek.cozumZaman = SIMDI(); }
    denetimKaydet();
    const wo = woBul(istek.woId);
    if (wo && durum === "cozuldu") olayEkle(wo, "denetim", `Denetim çağrısı çözüldü · ${istek.sebep}`, null);
    return true;
}
// Denetimci kilidi açar: kilitli operasyonlar ve iş emri yeniden düzenlenebilir
function woKilitAc(wo) {
    if (!woKilitli(wo)) return hata("İş emri kilitli değil");
    wo.kilit = null;
    return olayEkle(wo, "denetim", "Kilit açıldı · denetimci düzenlemeye izin verdi", null, true);
}
