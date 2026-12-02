// =====================================================================
// ÖRNEK VERİLER
// Buradaki her şey uydurmadır. Gerçek müşteri, sipariş, personel veya
// fiyat bilgisi KOYMAYIN. İleride bunların yerini bir API alacak.
// =====================================================================

const KULLANICI = { ad: "Mertkan Sadic", rol: "test_player" };

const OZET = {
    aktifMakina: 18,
    toplamPersonel: 42,
    toplamUretim: 2310,
    bekleyenIs: 386,
    bekleyenSiparis: 57,
    bekleyenKalite: 12,
    sevkiyataHazir: 4,
    bekleyenSatinAlma: 23,
};

// Menüdeki sayı rozetleri
const ROZETLER = {
    siparisler: 57,
    "satin-alma": 23,
    "uretim-kalite": 12,
    "giris-kalite": 5,
    sevkiyat: 31,
};

const VERI_GIRISI = [
    { ad: "Sipariş", yuzde: 72 },
    { ad: "İş Emri", yuzde: 48 },
    { ad: "Kalite", yuzde: 91 },
    { ad: "Sevkiyat", yuzde: 35 },
];

const OPERATOR_DURUMU = { makinaBasinda: 9, bosta: 33 };

const HAFTALIK_URETIM = [
    { gun: "Çar", adet: 210 }, { gun: "Per", adet: 385 }, { gun: "Cum", adet: 290 },
    { gun: "Cmt", adet: 120 }, { gun: "Paz", adet: 0 }, { gun: "Pzt", adet: 340 },
    { gun: "Sal", adet: 265 },
];

const KALITE = { onayli: 812, reddedildi: 27, hurda: 19 };

// durum: aktif | bakim | durdu
const MAKINALAR = [
    { ad: "5 Eksen İşleme-1", model: "Örnek Marka X-700", kod: "CNC-5-1", durum: "aktif", hol: "Hol-1", operator: 1 },
    { ad: "5 Eksen İşleme-2", model: "Örnek Marka X-630", kod: "CNC-5-2", durum: "durdu", hol: "Hol-1", operator: 0 },
    { ad: "5 Eksen İşleme-3", model: "Örnek Marka X-500", kod: "CNC-5-3", durum: "aktif", hol: "Hol-1", operator: 1 },
    { ad: "Dik İşleme-1", model: "Örnek Marka V-50", kod: "CNC-4-1", durum: "aktif", hol: "Hol-2", operator: 0 },
    { ad: "Dik İşleme-2", model: "Örnek Marka V-50", kod: "CNC-4-2", durum: "bakim", hol: "Hol-2", operator: 0 },
    { ad: "Dik İşleme-3", model: "Örnek Marka V-65", kod: "CNC-4-3", durum: "aktif", hol: "Hol-2", operator: 2 },
    { ad: "Torna-1", model: "Örnek Marka T-200", kod: "CNC-T-1", durum: "aktif", hol: "Hol-3", operator: 1 },
    { ad: "Torna-2", model: "Örnek Marka T-200", kod: "CNC-T-2", durum: "aktif", hol: "Hol-3", operator: 0 },
    { ad: "Yatay İşleme-1", model: "Örnek Marka H-80", kod: "CNC-H-1", durum: "aktif", hol: "Yeni Hol", operator: 1 },
    { ad: "Taşlama-1", model: "Örnek Marka G-10", kod: "TSL-1", durum: "aktif", hol: "Yeni Hol", operator: 0 },
];

const BILDIRIMLER = [
    { saat: "09:12", metin: 'SIP-2026-0041 numaralı siparişin durumu "Taslak" → "Onaylandı" olarak değiştirildi.' },
    { saat: "08:47", metin: 'SIP-2026-0038 numaralı siparişin durumu "Onaylandı" → "İptal Edildi" olarak değiştirildi.' },
    { saat: "Dün 16:30", metin: "İE-2026-0112 iş emri Torna-1 tezgahında tamamlandı." },
    { saat: "Dün 14:05", metin: "GKK-0019 giriş kalite kontrolü onaylandı." },
    { saat: "Dün 11:20", metin: 'SIP-2026-0035 numaralı siparişin durumu "Onaylandı" → "Taslak" olarak değiştirildi.' },
];

const DUYURULAR = [
    { baslik: "Termin Geçmiş Siparişler", metin: "14 siparişin termini geçti.", renk: "kirmizi", ikon: "calendar-alert" },
    { baslik: "Bakımdaki Tezgahlar", metin: "1 tezgah bakımda.", renk: "turuncu", ikon: "wrench-clock" },
];

const SON_SIPARISLER = [
    { no: "SIP-2026-0041", durum: "Onaylandı", musteri: "Müşteri A Savunma A.Ş.", kalem: 2, adet: 40, tutar: "18.400 USD" },
    { no: "SIP-2026-0040", durum: "Taslak", musteri: "Müşteri B Havacılık", kalem: 1, adet: 12, tutar: "3.250 EUR" },
    { no: "SIP-2026-0039", durum: "Onaylandı", musteri: "Müşteri C Makina", kalem: 5, adet: 260, tutar: "142.000 TRY" },
    { no: "SIP-2026-0038", durum: "İptal Edildi", musteri: "Müşteri A Savunma A.Ş.", kalem: 1, adet: 8, tutar: "-" },
    { no: "SIP-2026-0037", durum: "Onaylandı", musteri: "Müşteri D Otomotiv", kalem: 3, adet: 75, tutar: "9.900 USD" },
];

const BEKLEYEN_KALITE = [
    { no: "KK-20261124-001", parca: "BRAKET, ÖRNEK-1", adet: 17 },
    { no: "KK-20261124-002", parca: "GÖVDE, ÖRNEK-2", adet: 50 },
    { no: "KK-20261127-003", parca: "PİM, ÖRNEK-3", adet: 6 },
    { no: "KK-20261127-004", parca: "KAPAK, ÖRNEK-4", adet: 9 },
];

const BUGUNKU_URETIM = { tamamlananIs: 7, toplamAdet: 265 };

const PERSONEL_KONUMLARI = [
    { ad: "Ali Yılmaz", makina: "5 Eksen İşleme-1" },
    { ad: "Ayşe Demir", makina: "Dik İşleme-3" },
    { ad: "Mehmet Kaya", makina: "Torna-1" },
    { ad: "Zeynep Çelik", makina: "Yatay İşleme-1" },
];

const DUSUK_STOK = [
    { ad: "Alüminyum 7075 Ø60", miktar: "12 m", esik: "20 m" },
];

const ONCELIKLI_SIPARISLER = {
    acil: [
        { no: "SIP-2026-0012", kalem: 2 }, { no: "SIP-2025-0343", kalem: 1 },
        { no: "SIP-2026-0021", kalem: 6 },
    ],
    yuksek: [
        { no: "SIP-2026-0024", kalem: 2 }, { no: "SIP-2026-0029", kalem: 1 },
        { no: "SIP-2026-0031", kalem: 20 }, { no: "SIP-2026-0033", kalem: 5 },
    ],
};

const TEZGAH_IS_YUKU = [
    { makina: "Dik İşleme-1", kod: "CNC-4-1", isEmri: "İE-2026-0171", bekleyen: 24, sure: "38 gün 5 saat" },
    { makina: "5 Eksen İşleme-2", kod: "CNC-5-2", isEmri: "İE-2026-0120", bekleyen: 18, sure: "31 gün 9 saat" },
    { makina: "Torna-1", kod: "CNC-T-1", isEmri: "İE-2026-0149", bekleyen: 15, sure: "22 gün 18 saat" },
    { makina: "5 Eksen İşleme-1", kod: "CNC-5-1", isEmri: "İE-2026-0101", bekleyen: 11, sure: "15 gün" },
];

const TERMIN_TAKIBI = {
    gecmis: [
        { no: "SIP-2025-0343", gun: 62 }, { no: "SIP-2025-0298", gun: 41 },
        { no: "SIP-2026-0003", gun: 17 },
    ],
    bugun: [{ no: "SIP-2026-0025" }, { no: "SIP-2026-0027" }],
    yaklasan: [{ no: "SIP-2026-0030", gun: 1 }, { no: "SIP-2026-0034", gun: 3 }],
};

const BUGUNKU_SEVKIYATLAR = [];
const ALT_YUKLENICI_ISLEMDE = [];
const ALT_YUKLENICIDE_BEKLEYEN = [];
const ALT_YUKLENICIDEN_GELEN = [];
