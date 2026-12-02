# Ara Kaliteye Gönderme — Klonda Denenen Tasarım

Bu not, "Ara Kaliteye Gönderme Arayüzü" sorun listesine karşı PlanFlow Klon'da
uygulanan çözümü anlatır. Amaç ekipte tartışılacak somut bir öneri sunmak:
her şey Akış Tahtası'nda denenebilir (Üretim Holleri → Sistem Test Holü → ENG Live).

## Özet: "Planda operasyon, üretimde faz"

Seçenek A ile B'nin iyi taraflarını birleştirir.

- **Planlamacı için kalite bir operasyondur.** Rotada ayrı bir adım olarak durur
  (Seçenek B / Sorun 2 çözülür). Her kalite adımının iki ayarı vardır:
  - **Kontrol şekli:** `Numune` (ara kalite) ya da `%100 kontrol` (ör. Son Kontrol, Giriş Kalite).
  - **Kaynak operasyon:** bu kalite adımı hangi operasyonun parçalarını kontrol ediyor.
    Varsayılanı kendinden önceki ilk iş adımıdır; rota düzenleyiciden değişir.
- **Operatör için numune, operasyonun bir fazıdır.** Karttan **"Kaliteye gönder"** denir.
  Numune kendi operasyonunda **KALİTE** bölümünde bekler; sütunlar arasında taşınmaz.

## Sorunlar ve çözümleri

| Sorun | Klondaki çözüm |
|---|---|
| **A1** Son operasyondan günlük numune, arada tesviye var | "Kaliteye gönder" penceresinde **"Önce tesviyeden geçti"** kutusu var. Numune kaynak operasyonda kalır, tesviye adımı atlanmış gibi görünmez. Hedef kalite adımını sistem önerir ("(planlı)" etiketiyle). Yanlış adım seçilirse uyarır. |
| **A2** Hazırlık/ara operasyondan kaliteye gidiş sistem dışında kalıyor; operatör kartı kaliteye sürüklüyor | Kart **numune kalite sütununa sürüklenirse taşıma yapılmaz, "Kaliteye gönder" penceresi açılır.** Böylece sezgisel hareket doğru işleme dönüşür. Kaynak operasyon ve geri dönüş yeri kartın üzerinde kayıtlı kalır, adım atlama sayılmaz. Planlı kaynak dışından gelen numune **"plan dışı numune"** olarak işaretlenir. |
| **A3** İnceleme bitince geri sürükleme, yanlış durumla dönme | Numune hiç taşınmadığı için **geri sürükleme gerekmez.** Sonuç girildiğinde kart kendiliğinden doğru duruma geçer: **Onay → Tamamlandı**, **Yeniden işlem → Üretime hazır**, **Hurda → FİRE (HURDA)**. Genel geri sürükleme için kural tahmin etmez, **neden sorar**: sayım düzeltmesi (durum korunur) / yeniden işlem (üretime hazır) / işi bitmiş (tamamlandı). |
| **A4** Geri sürüklemede tezgah etiketi | Kurallar yazılı ve tahtadaki **"?"** düğmesinde görünür (`TEZGAH_KURALLARI`): ileri taşımada hedef operasyonun planlı tezgahı alınır (önceki tezgah saklanır). Numune, kaliteden dönüş, sayım düzeltmesi ve yeniden işlemde **etiket değişmez.** |
| **A5** Kalite atlanarak tesviyeye gidiş adım atlama görünüyor | **Numune modundaki kalite adımları akışı durdurmaz.** Bu adımın üzerinden geçmek adım atlama sayılmaz. "Tamamla ve sonraki adıma aktar" bu adımları kendiliğinden geçer. |
| **B1** Her operasyondan gönderilebilir, nerede istendiği belli değil | Gönderim her operasyondan **mümkün**, ama hangisinin **planlı** olduğu kalite adımının "kaynak operasyon" ayarından bilinir. Sistem planlıyı önerir; plan dışıyı işaretleyip Müdahale listesine düşürür. |
| **B2** Planlamacı ile üretim farklı kavramlar görüyor | Aynı veri iki yerde gösteriliyor. Planda kalite adımı bir sütun olarak duruyor ve üzerinde "Numuneler kaynak operasyonunda görünür: #2 …" yazıyor. Üretimde ise numune kaynak sütunun KALİTE bölümünde. |
| **B3** Sayımda numune "üretimde" görünür | Numune ayrı bir **KALİTE** bölümünde (İnceleme Bekliyor / İnceleniyor) durur. Sayımda "üretimde" ile karışmaz ama hangi operasyona ait olduğu bellidir. |

## Numunenin görünümü (son hâli)

- **Kaliteye gönderilen numunenin kartı kalite sütununda** "GELEN İŞ" bölümünde durur (inceleme bekliyor: sarı, inceleniyor: mavi).
  Kalite kendine iş geldiğini GELEN İŞ bölümünden görür (yanıp sönen "yeni" etiketi ve sütun nabzı kaldırıldı).
- **Kaynak operasyonda** (ör. Torna 2) KALİTEDE bölümünde kesik çizgili bir **referans fişi** kalır.
  Fiş ile kart aynı renk ve 🔗 ile eşlenir; birinin üzerine gelince ikisi vurgulanır. Ana kart vurgulanmaz,
  üzerindeki "1 adedi kalitede" etiketiyle ilişkiyi gösterir.
- **Sonucu girilen numune kalitede bekler** ("SONUÇ GİRİLDİ · TESLİM BEKLİYOR"). Düğmeler **sadece kaynak operasyondaki fişte** durur:
  - **Onay** → yeşil **"Teslim al"** → kart "Tamamlandı" olur; ana kartla birleştirmek için kart penceresindeki **Birleştir**
    kullanılır (ana kart listenin başında işaretli gelir).
  - **Yeniden işlem** → turuncu **"Teslim al"** → kart "Üretime hazır" olur; teslim alınınca üzerindeki etiketler (plan dışı, yeniden işlem) kalkar.
  - **Hurda** → parça hemen fire sayılır; fişte "Kalite bu parçayı hurdaya götürecek" yazar, altında kırmızı **"Teslim al"**.
    Teslim alınınca kart kaynak operasyonun FİRE (HURDA) bölümüne geçer.
- **Ayar kontrolü:** gönderirken "tezgah bekliyor mu?" sorulur. Evet denirse talep kalite birimine "Ayar kontrolü" olarak gider,
  hem tahtada hem Üretim Kalite Kontrol ekranında en üstte durur. Tahtada sabit durur (dalgalanma yok);
  Üretim Kalite Kontrol ekranında karar verilene dek turuncu çerçeveyle yanıp söner.
- **Geri taşıma:** sebep yazmak zorunludur; kart PLAN DIŞI olur, sebep kartta ve geçmişte görünür.
- **Gönderme kuralları:** kaliteye sadece **"Tamamlandı"** kart gönderilir (düğme ve sürükleme dahil). Pencerede sadece **numune adedi**
  sorulur; kalite adımı otomatik seçilir (planlı olan, yoksa sonraki). Numune kalitedeyken tezgahı **"kalite sonucunu bekliyor"** görünür.
- Ara Kalite'deki **"SONUÇLANAN"** rozetlerine tıklayınca hangi numunenin, nereden geldiği, ne zaman karar verildiği ve şu an nerede olduğu açılır.
  Onay ve yeniden işlemde kart kendi sütununa sürüklenerek de teslim alınabilir; başka sütuna bırakılırsa alınmaz.
- **Sütun görünümü:** üretim operasyonları beyaz; kalite, özel proses ve fason sütunları **tek ve aynı gri "pasif" görünümde**
  (yumuşak açık zemin, düz kenar, gri düğmeler; başlık, emoji ve kartlar renksiz; yazılar soluklaştırılmaz, tam okunur). Düğmeler kalite ekibi için çalışmaya devam eder; içerideki kartlar kendi renginde kalır. Özel proses listesi
  PlanFlow'un Üretim Holleri ekranındaki "ÖZEL PROSES" grubundan alındı (Helicoil, Kaplama, Lazer Markalama, Markalama, Mekanik Montaj, Pim Çakma, Tesviye).
- **Yetki ayrımı:** operasyondaki fiş sadece bilgi ve "Teslim al" içindir; fişe tıklamak kart penceresini açmaz.
  Kalite kararları (Onayla / Yeniden işlem / Hurda) sadece kalite sütunundaki karta tıklayınca çıkar.
- **Uzak sütunlar:** kaynak operasyon ile kalite adımı arasında çok sütun olduğunda fiş ile kart aynı ekranda görünmez.
  Bunun için: (1) birinin üzerine gelince eşi ekran dışındaysa tahtanın kenarında **"🔗 Eşi N sütun sağda/solda"**
  işareti çıkar; (2) tıklayınca tahta **eşine kayar ve eşi parlar** (fişteki ↗ ve karttaki "← #…" bağlantısı da aynı işi yapar).
  Düşünülen diğer seçenekler: aradaki sütunları geçici daraltmak, sütun başlığında "🔗 2 numune → #7" rozeti, tahtanın üstünde mini harita.

## Kalite ekibinin ekranı

**Kalite → Üretim Kalite Kontrol** sayfası artık tahtadaki gerçek numuneleri listeler:
Numune / %100 Kontrol sekmeleri, İnceleme Bekliyor → İncelemede → Sonuçlanan aşamaları.
Kalite burada "İncelemeye al / Onayla / Yeniden işlem / Hurda" der; kart tahtada
kendiliğinden güncellenir. Böylece "parça ne zaman geri alınacak, sonuç ne" bilgisi
sözlü kalmaz (A2'nin ikinci yarısı).

## Arkadaşların tasarımından alınanlar

- Özet değerler (Hedef, Hammadde, İşlemde, Üretilen, Fire, Tahmini Bitiş) üst çubukta.
- Sütun içinde **KALİTE** ve **FİRE (HURDA)** bölümleri; kalite alt durum rozetleri.
- Kartta tezgah + hol + **operatör** etiketi.
- Çalışan sütunun yeşil üst çizgisi, "AKTİF" kullanıcı avatarları, "Denemeyi sıfırla".

## Açık sorular (ekiple konuşulacak)

1. %100 kontrol adımlarında da numune mantığı mı istenir, yoksa bütün parti mi taşınmalı? (Klonda: bütün parti taşınıyor.)
2. Yeniden işlem gören parça hangi operatöre atanmalı: ilk işleyene mi, boştakine mi?
3. Plan dışı numune için onay gerekli mi, yoksa sadece işaretlemek yeterli mi?
4. Günlük numune kuralı ("her gün 1 parça") sistemde hatırlatma olarak tanımlanmalı mı?

## Adım atlama yasağı

İleri taşıma sadece sıradaki adıma yapılabilir; aradaki adımlar (ör. Ara Kalite ve Tesviye) atlanamaz. Ara Kalite'den önceki operasyondaki
kartın iki çıkışı vardır: **Kaliteye gönder** (numune) ya da **"Tesviye adımına gönder"** (sıradaki adım). Geri taşıma sebep yazılarak yapılır.
