// =====================================================================
// SAYFALAR İÇİN ÖRNEK VERİ ÜRETİCİSİ
// Bütün isimler, firmalar, numaralar ve tutarlar uydurmadır.
// Sabit tohumlu rastgele sayı kullanıldığı için her açılışta aynı veri gelir.
// =====================================================================

let _tohum = 20261201;
function rnd() { _tohum = (_tohum * 1664525 + 1013904223) % 4294967296; return _tohum / 4294967296; }
const rsayi = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
const rsec = dizi => dizi[Math.floor(rnd() * dizi.length)];
const pad = (n, u = 4) => String(n).padStart(u, "0");
const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const tarihYaz = d => `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}`;
const tarihNokta = d => `${pad(d.getDate(), 2)}.${pad(d.getMonth() + 1, 2)}.${d.getFullYear()}`;
const saatYaz = d => `${pad(d.getHours(), 2)}:${pad(d.getMinutes(), 2)}`;
const gunOnce = g => { const d = new Date(2026, 11, 1, 11, 30); d.setDate(d.getDate() - g); return d; };

// ---- İsimler ----
const ADLAR = ["Ali", "Ayşe", "Mehmet", "Zeynep", "Mustafa", "Elif", "Emre", "Fatma", "Burak", "Merve", "Can", "Selin",
    "Hakan", "Esra", "Oğuz", "Deniz", "Kerem", "Gizem", "Serkan", "Büşra", "Onur", "Ece", "Volkan", "Derya"];
const SOYADLAR = ["Yılmaz", "Demir", "Kaya", "Çelik", "Şahin", "Yıldız", "Aydın", "Öztürk", "Arslan", "Doğan",
    "Koç", "Kurt", "Özdemir", "Polat", "Aksoy", "Erdem", "Güneş", "Tekin", "Bulut", "Karaca"];
const kisiAdi = () => `${rsec(ADLAR)} ${rsec(SOYADLAR)}`;
const kullaniciAdi = ad => ad.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(" ", ".");

// ---- Müşteriler (üst yükleniciler) ----
const MUSTERILER = [
    { kod: "MUS-A", ad: "Müşteri A Savunma A.Ş." }, { kod: "MUS-B", ad: "Müşteri B Havacılık A.Ş." },
    { kod: "MUS-C", ad: "Müşteri C Elektronik Ltd." }, { kod: "MUS-D", ad: "Müşteri D Otomotiv A.Ş." },
    { kod: "MUS-E", ad: "Müşteri E Makina Sanayi" }, { kod: "MUS-F", ad: "Müşteri F Uzay Teknolojileri" },
    { kod: "MUS-G", ad: "Müşteri G Medikal" }, { kod: "MUS-H", ad: "Müşteri H Enerji A.Ş." },
    { kod: "ENG", ad: "ENG Havacılık (iç sipariş)" },
];
const UST_YUKLENICILER = MUSTERILER.map(m => {
    const yetkili = m.kod === "ENG" ? "—" : kisiAdi();
    return {
        kod: m.kod, ad: m.ad, yetkili,
        telefon: m.kod === "ENG" ? "—" : `0 (5${rsayi(30, 59)}) ${rsayi(100, 999)} ${pad(rsayi(0, 99), 2)} ${pad(rsayi(0, 99), 2)}`,
        eposta: m.kod === "ENG" ? "—" : `${kullaniciAdi(yetkili)}@ornek-${m.kod.toLowerCase()}.com`,
        toplamSiparis: rsayi(0, 90), durum: "Aktif",
    };
});

// ---- Siparişler ----
const SIPARIS_DURUMLARI = ["Onaylandı", "Onaylandı", "Onaylandı", "Taslak", "İptal Edildi", "Tamamlandı"];
const PARA = ["USD", "USD", "EUR", "TRY"];
const SIPARISLER = Array.from({ length: 118 }, (_, i) => {
    const g = Math.floor(i * 1.3) + rsayi(0, 1);
    const d = gunOnce(g), giris = gunOnce(Math.max(0, g - rsayi(0, 3)));
    const kalem = rsayi(1, 12), adet = kalem * rsayi(2, 40);
    const durum = rsec(SIPARIS_DURUMLARI);
    const termin = new Date(d); termin.setDate(termin.getDate() + rsayi(20, 120));
    return {
        no: `SIP-2026-${pad(260 - i)}`, musteri: rsec(MUSTERILER).ad, tarih: tarihYaz(d), giris: tarihYaz(giris),
        tutar: durum === "Taslak" ? 0 : rsayi(1, 400) * 150, para: rsec(PARA), durum, kalem, adet,
        termin, gecikti: termin < gunOnce(0) && durum === "Onaylandı",
        oncelik: rsec(["Normal", "Normal", "Normal", "Yüksek", "Acil"]),
    };
});

// ---- Parçalar ve operasyonlar ----
const PARCA_ADLARI = ["ÖN PLAKA", "GÖVDE, DOLUDAN İŞLEME", "BRAKET", "MİL", "KAPAK", "FLANŞ", "BURÇ", "PİM",
    "MANIFOLD", "KONNEKTÖR GÖVDESİ", "DİŞLİ", "SOĞUTUCU", "YATAK", "TAŞIYICI", "ARA PARÇA", "SOMUN"];
const parcaAdi = () => `${rsec(PARCA_ADLARI)}${rnd() < .5 ? "-" + rsayi(1, 9) : ""}`;

const OPERASYON_TANIMLARI = [];
[["MILL_3", "Talaşlı İmalat 3 Eksen", 5, "Freze", 30], ["MILL_4", "Talaşlı İmalat 4 Eksen", 4, "Freze"],
 ["MILL_5", "Talaşlı İmalat 5 Eksen", 6, "Freze"], ["MILL_CY", "Talaşlı İmalat CY Eksen", 4, "Freze"],
 ["TURN", "Torna", 6, "Torna", 25], ["GRIND", "Taşlama", 2, "Taşlama"], ["EDM", "Tel Erozyon", 2, "Erozyon"]]
    .forEach(([kod, ad, n, kat, sure]) => {
        for (let i = 1; i <= n; i++) OPERASYON_TANIMLARI.push({
            kod: `${kod}_${i}`, ad: `${ad} ${i}. Operasyon`, kategori: kat,
            sure: sure ? `${sure + (i === 5 ? 15 : 0)} dk` : "—", tip: "Üretim", durum: "Aktif",
        });
    });
["Tesviye", "Mekanik Montaj", "Helicoil", "Kaplama", "Lazer Markalama", "Pim Çakma", "Isıl İşlem", "Boya",
 "Yıkama", "Paketleme"].forEach((ad, i) => OPERASYON_TANIMLARI.push({
    kod: `PROC_${pad(i + 1, 2)}`, ad, kategori: "Özel Proses", sure: "—", tip: "Üretim", durum: "Aktif" }));
["Ara Kontrol", "Son Kontrol", "CMM Ölçüm", "Tesviye Kontrol"].forEach((ad, i) => OPERASYON_TANIMLARI.push({
    kod: `QC_${i + 1}`, ad, kategori: "Kalite", sure: "—", tip: "Kalite Kontrol", durum: "Aktif" }));

const URETIM_OPS = OPERASYON_TANIMLARI.filter(o => o.tip === "Üretim");
const OPERASYONLAR = Array.from({ length: 140 }, (_, i) => {
    const planlanan = rsayi(1, 120);
    return {
        isEmri: `İE-2026-${pad(10349 - i, 5)}${rnd() < .08 ? "-K" + rsayi(1, 3) : ""}`,
        urunAdi: rnd() < .1 ? "" : parcaAdi(), urunKodu: rnd() < .6 ? "" : `PRC-${rsayi(1000, 9999)}`,
        planlanan, tamamlanan: rnd() < .5 ? "-" : rsayi(0, planlanan),
        operasyon: rsec(URETIM_OPS).ad, uretici: "ENG Havacılık", oncelik: rsec(["Normal", "Normal", "Normal", "Yüksek", "Acil"]),
    };
});

// ---- Tezgahlar ve holler ----
const HOLLER = [
    { ad: "Hol-1", lider: kisiAdi() }, { ad: "Hol-2", lider: kisiAdi() }, { ad: "Hol-3", lider: kisiAdi() },
    { ad: "Hol-4", lider: kisiAdi() }, { ad: "Sistem Test Holü", lider: null }, { ad: "Yeni Hol", lider: null },
];
const TEZGAH_TIPLERI = [["CNC-3", "Dik İşleme (3 Eksen)", "Örnek V-"], ["CNC-4", "Dik İşleme (4 Eksen)", "Örnek VM-"],
    ["CNC-5", "5 Eksen İşleme", "Örnek X-"], ["CNC-T", "CNC Torna", "Örnek T-"], ["CNC-7", "Torna-Freze", "Örnek TF-"]];
const TEZGAHLAR = Array.from({ length: 37 }, (_, i) => {
    const [kodOn, tip, model] = rsec(TEZGAH_TIPLERI);
    const hol = i < 10 ? HOLLER[0] : i < 16 ? HOLLER[1] : i < 22 ? HOLLER[2] : i < 33 ? HOLLER[3] : HOLLER[5];
    const durum = i === 4 ? "durdu" : i === 12 ? "bakim" : i === 27 ? "bosta" : "calisiyor";
    return {
        ad: `${tip.split(" (")[0]}-${i + 1}`, model: `${model}${rsayi(5, 12) * 100}`, kod: `${kodOn}-${i + 1}`, tip,
        hol: hol.ad, durum, operator: durum === "calisiyor" ? rsayi(0, 2) : 0,
        bekleyen: rsayi(3, 90), hareket: rsayi(20, 480),
        // Zaman çizelgesindeki işler: [başlangıç saati, süre saat]
        isler: durum === "calisiyor" ? [[-2 + rnd() * 2, 1 + rnd() * 3], [3 + rnd(), 1 + rnd() * 2], [6 + rnd() * 2, 2 + rnd() * 3]] : [],
    };
});

// ---- Alt yükleniciler ve tedarikçiler ----
const YETENEKLER = ["Torna", "Talaşlı İmalat", "Freze", "Kaplama", "Boya", "Isıl İşlem", "Yay", "Tasarım",
    "Kaynak", "Lazer Kesim", "Taşlama", "Montaj", "Medikal Parça", "Lineer Sistemler", "Eloksal"];
const ALT_YUKLENICILER = Array.from({ length: 24 }, (_, i) => {
    const yet = [...new Set(Array.from({ length: rsayi(1, 6) }, () => rsec(YETENEKLER)))];
    return {
        kod: `${i % 3 ? "SUB" : "OPR"}-${pad(i + 1, 3)}`, ad: `ÖRNEK ALT YÜKLENİCİ ${String.fromCharCode(65 + i)} ${rsec(["MAKİNA", "KAPLAMA", "HAVACILIK", "METAL", "SANAYİ"])}`,
        yetkili: rnd() < .3 ? kisiAdi() : "—", telefon: rnd() < .3 ? `0 (2${rsayi(10, 99)}) ${rsayi(100, 999)} ${pad(rsayi(0, 99), 2)} ${pad(rsayi(0, 99), 2)}` : "—",
        yetenekler: yet, onay: "—", durum: "Aktif",
    };
});
const MALZEMELER = [["ALÜMİNYUM 6061", "HM-ALU-6061"], ["ALÜMİNYUM 7075", "HM-ALU-7075"], ["PİRİNÇ CUZN37", "HM-PIR-CUZN37"],
    ["PASLANMAZ 304", "HM-PSL-304"], ["PASLANMAZ 17-4PH", "HM-PSL-174"], ["TİTANYUM GR5", "HM-TI-GR5"],
    ["ÇELİK 4140", "HM-CLK-4140"], ["POM-C", "HM-PLS-POMC"]];
const TEDARIKCILER = Array.from({ length: 14 }, (_, i) => ({
    kod: `SUP-${pad(i + 1, 3)}`, ad: `ÖRNEK TEDARİKÇİ ${String.fromCharCode(65 + i)} ${rsec(["METAL", "ALÜMİNYUM", "PASLANMAZ", "PLASTİK", "MAKİNA"])}`,
    yetkili: "—", telefon: "—", eposta: "—", onay: "—", durum: "Aktif",
}));

// ---- Personel ve departmanlar ----
const DEPARTMANLAR = [["CADCAM", "CAD CAM", "CAD CAM departmanı"], ["CMM", "CMM", "CMM ölçüm departmanı"],
    ["CNC", "CNC", "CNC üretim departmanı"], ["GKK", "Giriş Kalite Kontrol", "Giriş kalite kontrol departmanı"],
    ["QC", "Kalite Kontrol", "Kalite kontrol departmanı"], ["ASM", "Montaj", "Montaj birimi"],
    ["PURCH", "Satın Alma", "Satın alma departmanı"], ["SHIP", "Sevkiyat", "Sevkiyat departmanı"],
    ["LEV", "Tesviye", "Tesviye birimi"], ["MGMT", "Yönetim", "Genel yönetim departmanı"],
    ["MEAS", "Ölçüm", "Ölçüm birimi"], ["PROD", "Üretim", "Üretim departmanı"], ["PLAN", "Üretim Planlama", "Üretim planlama departmanı"]]
    .map(([kod, ad, aciklama]) => ({ kod, ad, aciklama, kullanici: 0, durum: "Aktif" }));
const ROLLER = [["operator-web", "CNC"], ["operator-web", "CNC"], ["operator-web", "CNC"], ["operator-web", "Üretim"],
    ["measurement_operator", "CMM"], ["kalite-kontrol", "Kalite Kontrol"], ["planlama", "Üretim Planlama"],
    ["satinalma", "Satın Alma"], ["tesviye", "Tesviye"], ["stajyer", "CNC"], ["admin", "Yönetim"], ["sevkiyat", "Sevkiyat"]];
const PERSONEL = Array.from({ length: 42 }, () => {
    const ad = kisiAdi(), [rol, dep] = rsec(ROLLER);
    DEPARTMANLAR.find(d => d.ad === dep).kullanici++;
    return { kullanici: kullaniciAdi(ad), ad, rol, departman: dep, vardiya: rnd() < .5 ? "1. Vardiya" : rnd() < .5 ? "2. Vardiya" : "—", durum: "Aktif" };
}).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));

// ---- Hammadde stokları ----
const STOKLAR = Array.from({ length: 21 }, (_, i) => {
    const [ad, kod] = rsec(MALZEMELER), mastar = i === 7;
    const gelen = rsayi(1, 100), kul = rsayi(0, Math.floor(gelen / 2)), fire = rnd() < .4 ? rsayi(0, gelen - kul) : 0;
    const d = gunOnce(i * 2 + rsayi(0, 1));
    return {
        ad: mastar ? "M8x1.25 DİŞ MASTARI" : ad, kod: mastar ? "MS-M8-125" : kod, tur: mastar ? "Mastar" : "Hammadde",
        tarih: `${tarihNokta(d)} ${saatYaz(d)}`, gelen, kullanilan: kul, fire, kalan: gelen - kul - fire,
        siparis: rnd() < .5 ? rsec(SIPARISLER).no : null, tedarikci: rsec(TEDARIKCILER).ad, isEmri: rsec(OPERASYONLAR).isEmri,
        olcu: `L:${rsayi(2, 20) * 10} × W:${rsayi(1, 10) * 10} × H:${rsayi(1, 10) * 10}`,
        barkod: `HM--${d.getFullYear()}${pad(d.getMonth() + 1, 2)}${pad(d.getDate(), 2)}-${rsayi(100000, 999999)}-${rsayi(0x100000, 0xFFFFFF).toString(16).toUpperCase()}`,
    };
});

// ---- Satın alma ----
const ASAMALAR = ["Teklif bekliyor", "Teklif girildi", "Satın alma bekliyor", "Onay bekliyor", "Ek onay bekliyor", "Sipariş bekliyor", "Sipariş verildi"];
const TALEP_TIPLERI = ["Hammadde", "Hammadde", "Hammadde", "Hammadde", "Sarf Malzeme", "Mastar", "Hazır Ürün"];
const SATIN_ALMA = Array.from({ length: 96 }, (_, i) => {
    const d = gunOnce(Math.floor(i / 3));
    const durum = i < 40 ? "ONAYLANDI" : rsec(["TEKLİF BEKLİYOR", "TEKLİF BEKLİYOR", "ONAY BEKLİYOR", "SİPARİŞ VERİLDİ", "REDDEDİLDİ"]);
    const tutar = durum === "TEKLİF BEKLİYOR" ? null : rsayi(1, 200) * 25;
    return {
        no: `PR-${d.getFullYear()}${pad(d.getMonth() + 1, 2)}${pad(d.getDate(), 2)}-${rsayi(1000000, 9999999)}`,
        teklif: durum === "TEKLİF BEKLİYOR" ? "Teklif yok" : "Teklif onaylı",
        tip: rsec(TALEP_TIPLERI), kaynak: rnd() < .5 ? "Manuel" : rsec(OPERASYONLAR).isEmri, otomatik: rnd() < .5,
        parca: rsayi(100, 99999).toString(), siparis: rsec(SIPARISLER).no, talepEden: kisiAdi(),
        oncelik: rsec(["Normal", "Normal", "Düşük", "Yüksek", "Acil"]), durum, tutar,
        siparisDurumu: durum === "ONAYLANDI" || durum === "SİPARİŞ VERİLDİ" ? "KAPALI SİPARİŞ" : "—",
        asama: durum === "TEKLİF BEKLİYOR" ? "Teklif bekliyor" : durum === "ONAY BEKLİYOR" ? "Onay bekliyor" : rsec(ASAMALAR),
        tarih: `${tarihNokta(d)} ${saatYaz(d)}`,
    };
});

// ---- Kalite ----
const GIRIS_KALITE = {
    hammadde: SATIN_ALMA.filter(s => s.tip === "Hammadde").slice(0, 30).map((s, i) => ({
        no: s.no, firma: rsec(TEDARIKCILER).ad, kalem: rsayi(1, 3), tarih: s.tarih.split(" ")[0],
        durum: i < 5 ? "BEKLİYOR" : "TAMAMLANDI", lot: rnd() < .2 ? `LOT ${rsayi(1, 3)}` : null,
    })),
    altYuklenici: [],
    sarf: SATIN_ALMA.filter(s => s.tip !== "Hammadde").slice(0, 4).map(s => ({
        no: s.no, firma: rsec(TEDARIKCILER).ad, kalem: 1, tarih: s.tarih.split(" ")[0], durum: "TAMAMLANDI", lot: null })),
};

// ---- Sevkiyat ----
const SEVKIYATLAR = [
    { no: "SH-2611-0012", siparis: SIPARISLER[30].no, musteri: SIPARISLER[30].musteri, durum: "TALEP", teslim: "22.05.2026", miktar: 100, kalem: 1, tasiyici: "-" },
    { no: "SH-2610-0009", siparis: SIPARISLER[41].no, musteri: SIPARISLER[41].musteri, durum: "HAZIRLANIYOR", teslim: "05.12.2026", miktar: 40, kalem: 2, tasiyici: "Örnek Kargo" },
    { no: "SH-2603-0001", siparis: "-", musteri: "-", durum: "TESLİM EDİLDİ", teslim: "21.07.2025", miktar: 5, kalem: 1, tasiyici: "-" },
];
const SEVKE_HAZIR = SIPARISLER.filter(s => s.durum === "Onaylandı").slice(0, 12)
    .map(s => ({ siparis: s.no, musteri: s.musteri, parca: parcaAdi(), adet: rsayi(1, 50), kkTarihi: s.giris }));
const ALT_YUKLENICI_SEVK = Array.from({ length: 9 }, () => ({
    isEmri: rsec(OPERASYONLAR).isEmri, firma: rsec(ALT_YUKLENICILER).ad, islem: rsec(["Kaplama", "Isıl İşlem", "Boya", "Eloksal"]),
    adet: rsayi(2, 80), durum: rsec(["Gönderildi", "Alt yüklenicide", "Geri geldi"]) }));

// ---- Aktivite logları ----
const MODULLER = [["Siparişler", "/orders"], ["Sevkiyat", "/shipment"], ["Satın Alma", "/purchase"],
    ["Üretim Kalite Kontrol", "/inspection"], ["Tezgahlar", "/machines"], ["Hammadde & Stok", "/materials"]];
const AKTIVITELER = Array.from({ length: 160 }, (_, i) => {
    const d = new Date(2026, 11, 1, 11, 34); d.setSeconds(d.getSeconds() - i * rsayi(5, 90));
    const sayfa = rnd() < .6, [mod, yol] = rsec(MODULLER);
    const islem = sayfa ? `${mod} sayfası görüntülendi` : rsec(["Akış tahtasında kart taşındı", "Kart bölündü", "Sipariş durumu güncellendi", "Satın alma talebi oluşturuldu", "Muayene sonucu girildi"]);
    return {
        tarih: `${tarihNokta(d)} ${saatYaz(d)}:${pad(d.getSeconds(), 2)}`, kullanici: rnd() < .4 ? KULLANICI.ad : rsec(PERSONEL).ad,
        modul: sayfa ? mod : "board", islem, sayfa, yol, tur: sayfa ? "Görüntüleme" : "Güncelleme",
        durum: rnd() < .97 ? "Başarılı" : "Başarısız", sure: sayfa ? "-" : `${rsayi(80, 900)}ms`,
    };
});

// ---- Tezgah logları ----
function tezgahLoglari(kod) {
    const olaylar = ["Kart oluşturuldu", "Kart taşındı", "Tezgah değiştirildi", "Kart bölündü", "Kart silindi"];
    return Array.from({ length: 12 }, (_, i) => {
        const d = new Date(2026, 11, 1, 11, 0); d.setMinutes(d.getMinutes() - i * rsayi(30, 400));
        const olay = rsec(olaylar);
        return {
            tarih: `${tarihNokta(d)} ${saatYaz(d)}`, olay, kisi: rsec(PERSONEL).ad, isEmri: rsec(OPERASYONLAR).isEmri,
            detay: olay === "Tezgah değiştirildi" ? `${rsec(TEZGAHLAR).kod} → ${kod}` : olay === "Kart taşındı" ? `Sıra ${rsayi(1, 9)} → ${rsayi(1, 9)}` : "",
        };
    });
}

// ---- Sipariş tabloları ve dosyalar ----
const SIPARIS_TABLOLARI = [
    { ad: "Aralık 2026 Termin Listesi", sahip: KULLANICI.ad, duzenleme: "30 Kas 2026 16:12", boyut: "48 satır" },
    { ad: "Müşteri A Açık Kalemler", sahip: kisiAdi(), duzenleme: "28 Kas 2026 09:40", boyut: "112 satır" },
    { ad: "Haftalık Sevkiyat Planı", sahip: kisiAdi(), duzenleme: "25 Kas 2026 14:05", boyut: "23 satır" },
    { ad: "Geciken Siparişler Takip", sahip: kisiAdi(), duzenleme: "20 Kas 2026 11:18", boyut: "67 satır" },
];
const KLASORLER = Array.from({ length: 48 }, (_, i) => ({
    ad: rnd() < .7 ? pad(rsayi(1000000, 99999999), 8) : `${pad(rsayi(1000000, 99999999), 8)}-${rsayi(1, 9)}`,
    dosyalar: Array.from({ length: rsayi(0, 5) }, (_, j) => rsec(["teknik_resim", "olcum_raporu", "cam_programi", "malzeme_sertifikasi"]) + `_${j + 1}.` + rsec(["pdf", "pdf", "step", "nc"])),
})).sort((a, b) => a.ad.localeCompare(b.ad));

// ---- İş planlama ----
const IS_PLANLAMA = Array.from({ length: 22 }, (_, i) => {
    const s = rsec(SIPARISLER), n = rsayi(1, 3), op = rsec(URETIM_OPS).ad.replace(/ \d\. Operasyon/, "");
    const termin = new Date(2026, rsayi(1, 11), rsayi(1, 28));
    return {
        isEmri: `İE-2026-${pad(10184 - i * 7, 5)}`, parca: parcaAdi(), siparis: s.no, musteri: s.musteri,
        atanmis: i >= 9,
        islemler: Array.from({ length: n }, (_, k) => ({ ad: `${op} ${k + 1}. Operasyon`, adet: rsayi(1, 40), dk: rnd() < .3 ? rsayi(5, 60) : 0, sira: k > 0, termin: tarihYaz(termin) })),
    };
});
