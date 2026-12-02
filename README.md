# PlanFlow Klon — Sade sürüm

> Bu sürümde menüde sadece **Üretim Holleri** ve **Denetim Çağrıları** vardır; açılış sayfası Üretim Holleri.
> Akış Tahtası ve Üretim Kalite Kontrol ekranları bağlantılarla açılır. Tam sürümden tek farkı `app.js` içindeki `MENU`.
>
> 📘 **Adım adım kullanım kılavuzu (PDF):** [docs/KULLANIM-KILAVUZU.pdf](docs/KULLANIM-KILAVUZU.pdf)

Staj yerinde kullanılan PlanFlow ERP ekranlarının görünüşünü ve akışını örnek alarak
sıfırdan yazılmış bir çalışma kopyası. Şirketin kodu yoktur; bütün kod burada yeniden yazılmıştır.

## Çalıştırma
`index.html` dosyasını tarayıcıda açmak yeterli. Kurulum gerekmez.

## Dosyalar
Yüklenme sırasına göre:
- `index.html`: sayfa iskeleti (sol menü, üst çubuk, içerik alanı)
- `style.css`: tasarım değerleri en üstte `:root` içinde
- `data.js`: Dashboard'un **örnek verileri**
- `ornek-veri.js`: diğer sayfaların **örnek veri üreticisi** (sabit tohumlu, her açılışta aynı veri)
- `bilesenler.js`: ortak parçalar: `baslik()`, `tablo()` (arama + sayfalama + filtre), `cipler()`, `sekmeSec()`, `bildir()`
- `app.js`: menü tanımı (`MENU`), sayfa yönlendirme (`#sayfa-adi`) ve Dashboard
- `sayfalar.js`: diğer 21 modülün sayfaları
- `akis-veri.js`: iş emri / Akış Tahtası veri modeli ve kart işlemleri (böl, birleştir, taşı, fire, kalite, rota). Değişiklikler tarayıcının localStorage'ında saklanır.
- `akis.js`: hol detayı (`#uretim-holleri/4`), Akış Tahtası (`#akis-tahtasi/<iş emri>`) ve Üretim Kalite Kontrol ekranları
- `KALITE-TASARIMI.md`: ara kaliteye gönderme sorunlarına karşı denenen tasarım (ekiple tartışmak için)

## Akış Tahtası nasıl çalışır
- Her **sütun** iş emrinin rotasındaki bir operasyon (üretim, kalite veya fason).
- Her **kart** bir parça partisi: `Üretime hazır → Üretimde → Tamamlandı`; ayrıca **KALİTE** ve **FİRE (HURDA)** bölümleri var.
- **İleri** taşıma sadece **sıradaki adıma** yapılabilir; adım atlanamaz (ör. Talaşlı İmalat'tan Tesviye'ye ya da Son Kontrol'e geçilemez).
  Ara Kalite'den önceki operasyondaki kartlardan numune **Kaliteye gönder** ile Ara Kalite'ye ayrılır.
  Kart penceresinde tekil "… adımına gönder" aksiyonu yoktur. Bitmeden taşınan kart **plan dışı** olur (Tesviye hariç, aşağıya bakın).
- **Tesviye'ye geçiş tek kurala bağlıdır** (`tesviyeyeGonder()` tek giriş noktası; sütundaki düğme, sürükle-bırak, kart penceresindeki
  **Taşı** ve "Tesviye'ye gönder" hepsi buradan geçer, `kartTasi()` Tesviye'ye doğrudan ileri taşımayı reddeder):
  1. **Son operasyondan gelir:** sadece sıradaki adımı Tesviye olan sütundan (araya giren numune kalite adımı atlanır).
     Önceki operasyonlarda hurda olmayan kart varsa geçiş yasak: "Önceki operasyonlarda bitmemiş parça var".
  2. **Tek kart olur:** kaynak sütundaki hurda olmayan bütün kartlar Tesviye'de tek kartta birleşir; adet toplamdır, ilk kartın partisi
     korunur (partiler farklıysa notuna "Birleşik parti: …" yazılır).
  3. **Sadece bitmiş iş gider:** kaynakta **"Üretime hazır"** ya da **"Üretimde"** kart varsa geçiş yasak:
     "Bu operasyonda bitmemiş kart var". Geçiş plan içidir (geri dönüşten gelen kart da plan dışı kalmaz); Tesviye'de **"Üretime hazır"** başlar.
  - Kalitede bekleyen ya da teslim alınmamış numune varsa geçiş yasak: "Kalitede bekleyen numune var".
  - Gönderim geri alınamaz bir kilit koyduğu için **her zaman onay penceresi** açılır: tek kartta "Tesviye'ye gönder"
    (**Gönder ve kilitle**), birden fazla kartta "Bölünmüş kartlar var" (**Birleştir ve Gönder**). Pencere kart sayısını, toplam adedi,
    kartların listesini ve kilitlenecek operasyonları yazar; **Vazgeç** hiçbir şeyi değiştirmez. Tek kart sürüklense bile sütunun hepsi gider.
  - Geçmişe tek özet satırı düşer: `Tesviye'ye gönderildi · <kaynak> → Tesviye · N kart birleşti · X adet`.
  - Tesviye'den sonraki bir adımdan Tesviye'ye **geri** taşıma bu kurala girmez; normal geri taşıma (sebep + plan dışı) geçerlidir.
- **Kilit (Tesviye'ye gönderdikten sonra):** Tesviye'den önceki bütün sütunlar (aradaki numune kalite sütunu dahil) **griye düşer ve
  dokunulmaz olur** (`wo.kilit`): kart sürüklenemez, o sütunlara bırakılamaz, kart penceresi salt okunurdur (atama, durum, böl,
  birleştir, fire, taşı, sil yok), yeni kart ve toplu düğme yerine "Tesviye'ye gönderildi · dokunulamaz" yazar.
  **İş emrinin düzenleme yetkisi de kalkar:** Hol detayında "Durum Güncelle" ve rota düzenleyici kapanır. Aynı kontroller
  `akis-veri.js` içindeki kart/rota işlemlerinde de vardır (`kilitAcik`, `woDuzenlenebilir`). Kilidi sadece denetimci açar.
- **Denetimciyi çağır:** akış tahtasının üst çubuğundaki kırmızı düğme. Açılan pencereden sebep **seçilir** (Kalite / ölçü problemi,
  Yanlış operasyona gönderildi, Adet / kart hatası, Kilitli işlemde düzeltme gerekiyor, Tezgah arızası, Malzeme / hammadde eksik, Diğer)
  ya da **yazılır** ("Diğer" seçilirse yazmak zorunlu). İstek iş emri geçmişine de düşer; tahtada "Denetimci çağrıldı · bekleniyor" görünür.
  - **Denetimcinin ekranı:** menüde **Üretim → Denetim Çağrıları** (`#denetim`): "*Kişi* *Hol*'den sizi çağırıyor · *İE* iş emrinde
    problem var", sebep ve açıklama. Eylemler: **Akış tahtasında aç**, **Görüldü**, **Kilidi aç**, **Çözüldü**.
  - **Bildirim:** üst çubuktaki zilde yeni çağrı sayısı çıkar (tıklayınca denetim ekranı). Aynı tarayıcıda başka bir sekmede açık
    ekrana çağrı **anında** sağ üstte kalıcı bir bildirim olarak düşer (localStorage `storage` olayı). Gerçek bir sunucu olmadığı için
    çağrılar sadece aynı tarayıcıda görünür.
- **"Hepsini Tesviyeye Gönder (X adet)":** kaynak sütunda (numune kalite sütununda düğme çıkmaz), "Yeni kart oluştur" ile aynı görünümde,
  hemen üstünde; X sütundaki toplam adettir.
  Birden fazla kart varsa altında "N kart tek kartta birleşecek" uyarısı çıkar. Düğme şu durumlarda **pasiftir**
  (sebebi üzerine gelince ve düğmenin altında yazar): kaynakta kart yoksa, önceki operasyonlarda kart varsa,
  bu operasyonda "Üretime hazır" / "Üretimde" kart varsa, kalitede numune varsa.
- Hol-1'de sabit bir deneme iş emri vardır (`İE-2026-TEST-TESVIYE`, Aslan Parçası, 100 adet, 12 adımlık rota); `sabit: true` olduğu için her sekmede en üstte görünür.
  localStorage'da yoksa açılışta eklenir, "Denemeyi sıfırla" sonrasında da gelir.
- **Geri** sürükleme: **geri dönme sebebi** yazılır; kart **PLAN DIŞI** işaretlenir, durumu ve tezgahı korunur.
- **Ara Kalite'ye gönderme:** "Tezgahın durdurulmasını ya da bekletilmesini gerektiren bir durum var mı?" sorulur.
  **Evet** → talep **"Ayar kontrolü"** olur, kalitede en üstte durur; tezgah "bekliyor" görünür. (Tahtada sabit durur; Üretim Kalite Kontrol ekranında yanıp söner.)
  **Hayır** → normal gönderilir, üretim devam eder.
- **Geçişler:** işlemler anında uygulanır, kart yeni yerinde kısa bir parlama yapar. Sadece **Teslim al**'da (onay, yeniden işlem, hurda)
  **operasyondaki fişin** sağ üstünde **"Teslim alındı · 3 → 2 → 1"** sayacı çıkar (Ara Kalite'de sayım yok), sonra kart operasyona geçer;
  sayım bitince "Teslim alındı" yazısı kalmaz. "Hareketi azalt" ayarında sayaç atlanır.
- Ara Kalite'deki kartlar ve sonuç rozetleri **renksizdir** (içlerindeki rozetler dahil) ve animasyonsuz, sabit durur; üretim tarafı renkli kalır.
  Eşleşen fişin üzerine gelince kalitedeki kartın sadece **çerçevesi** yanar, içeriği gri kalır. Çerçeve rengi kartın durumunu gösterir:
  inceleme bekliyor sarı, inceleniyor mavi, onaylandı yeşil, yeniden işlem turuncu, hurda kırmızı, üretime hazır gri. Fiş her durumda kesik çizgilidir.
- **Kalite adımları** iki türlü: `numune` (ara kalite) ve `%100 kontrol` (son kontrol).
  Numune için karttan **"Kaliteye gönder"** denir. Numune **kartı kalite sütununa (GELEN İŞ)** geçer,
  kaynak sütunda 🔗 **referans fişi** kalır. Sonuç girilince kart **kalitede bekler**:
  - **Onay / Yeniden işlem:** operatör kaynak operasyondaki fişten **"Teslim al"** der (ya da kartı kendi sütununa sürükler).
    Onaylı parça "Tamamlandı", yeniden işlemdeki "Üretime hazır" olur. Ana kartla birleştirme kart penceresindeki **Birleştir** ile.
  - **Hurda:** parça hemen fire sayılır; fişte "Kalite bu parçayı hurdaya götürecek" yazar, altında kırmızı **"Teslim al"**.
  - Kaliteye **sadece "Tamamlandı" kart** gönderilir (sürükleme dahil); pencerede sadece numune adedi sorulur, kalite adımı otomatik seçilir.
  - Numune kalitedeyken parçanın tezgahı **"kalite sonucunu bekliyor"** olarak görünür. Ara Kalite'deki "SONUÇLANAN" rozetlerine tıklayınca ayrıntılar açılır.
- **Sütun görünümü:** **üretim operasyonları** (Helicoil, Mekanik Montaj gibi özel prosesler dahil) beyaz, mavi üst kenarlı ve **açıktır**
  (kartı olmasa da); Tesviye'ye gönderilmeden önceki üretim operasyonları da gönderim yapılana dek açıktır. **Tesviye**, **kalite ve fason** sütunları ile Tesviye'ye
  gönderildikten sonra **kilitlenen** operasyonlar gri ve **devre dışıdır**: kart açılmaz, sürüklenmez, bırakılmaz;
  "Yeni kart oluştur" / "Kontrol sonucu gir" pasiftir (başlıkta "DEVRE DIŞI" / "KİLİTLİ"). Kalite kararları **Üretim Kalite Kontrol**
  ekranından, numune teslimi üretim sütunundaki fişten (**Teslim al**), Tesviye'ye geçiş kaynak sütundaki **Hepsini Tesviyeye Gönder** ile yapılır.
- Kaynak operasyondaki fişe tıklamak pencere açmaz; **Onayla / Yeniden işlem / Hurda** kararları sadece kalitedeki karta tıklayınca çıkar.
- **Uzak sütunlar:** fiş ile kartın arasında çok sütun varsa, üzerine gelince tahtanın kenarında
  "🔗 Eşi N sütun sağda/solda" işareti çıkar; tıklayınca tahta eşine kayar ve eşi parlar (fişteki ↗, karttaki "← #…" de aynı işi yapar).
  Ayrıntılar: `KALITE-TASARIMI.md`, tahtadaki **"?"** düğmesi.
- **Numune bağı:** kalitedeki numune kartı ile kaynaktaki fiş aynı renk ve 🔗 ile eşlenir; birinin üzerine gelince ikisi vurgulanır
  (ana kart vurgulanmaz).
- **Birleştir** penceresi aynı adımdaki kartları listeler; birleşen kart seçilen kartın durumunu ve tezgahını alır.
- Son adımda tamamlanan adet hedefe ulaşınca iş emri otomatik "Tamamlandı" olur.
- Örnek veriye dönmek için tahtadaki **"Denemeyi sıfırla"** düğmesi ya da konsolda `akisSifirla()`.

Gerçek müşteri, sipariş, personel veya fiyat bilgisi koymayın.

## Yeni sayfa eklemek
1. `app.js` içinde `MENU`'de sayfanın bir `id`'si zaten var (örn. `siparisler`).
2. O sayfayı çizen bir fonksiyon yazın: `function siparisler() { return \`...html...\`; }`
3. Alttaki `SAYFALAR` nesnesine ekleyin: `const SAYFALAR = { dashboard, siparisler };`

Yazılmamış sayfalar otomatik olarak "Bu sayfa henüz yazılmadı" kartını gösterir.

## Durum
- [x] Menü, üst çubuk, mobil menü, daraltılabilir menü
- [x] Dashboard
- [x] 21 modülün liste/görünüm ekranları (arama, filtre, sekme, sayfalama çalışıyor)
- [x] Hol detayı (iş emri kartları, rota düzenleyici, durum güncelleme)
- [x] Akış Tahtası (kart işlemleri, sürükle-bırak, yan panel: yoğunluk / müdahale / geçmiş)
- [x] Kalite: numune gönderme, kalite kararları, geri taşıma kuralları, tezgah etiketi kuralları; Üretim Kalite Kontrol sayfası tahtaya bağlı
- [ ] Formlar: "Yeni …", "Düzenle", "Onayla" gibi düğmeler şimdilik sadece bilgi balonu gösteriyor
- [ ] Kalıcı veri (veritabanı / API)
