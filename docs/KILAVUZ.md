# PlanFlow Klon — Sade Sürüm Kılavuzu

Bu doküman, PlanFlow Klon'un **sade sürümünün** ne işe yaradığını, ekranların nasıl çalıştığını ve
Render üzerinde nasıl yayına alınacağını anlatır. Kodu açmadan, sadece bunu okuyarak sistemin mantığını
anlayabilmeniz için hazırlandı. Görseller uygulamanın gerçek ekran görüntüleridir.

> **Kısaca:** Operatör, iş emrinin parçalarını Akış Tahtası'nda operasyondan operasyona ilerletir.
> Parçalar Tesviye'ye **tek seferde ve bitmiş olarak** gönderilir; gönderildiği anda önceki operasyonlar
> **kilitlenir**. Kilitli bir şeyi düzeltmek gerekirse operatör **"Denetimciyi çağır"** der, istek
> denetimcinin ekranına düşer, kilidi sadece denetimci açar.

**İçindekiler**
1. [Sade sürümde ne var?](#1-sade-sürümde-ne-var)
2. [Nasıl açılır?](#2-nasıl-açılır)
3. [Üretim Holleri](#3-üretim-holleri)
4. [Akış Tahtası: renkler ve sütunlar](#4-akış-tahtası-renkler-ve-sütunlar)
5. [Kartlar](#5-kartlar)
6. [Tesviye'ye gönderme kuralı](#6-tesviyeye-gönderme-kuralı)
7. [Gönderdikten sonra: kilit](#7-gönderdikten-sonra-kilit)
8. [Denetimciyi çağır ve denetimci ekranı](#8-denetimciyi-çağır-ve-denetimci-ekranı)
9. [Baştan sona örnek akış](#9-baştan-sona-örnek-akış)
10. [Render'a kurulum](#10-rendera-kurulum)
11. [Bilinmesi gerekenler (sınırlar)](#11-bilinmesi-gerekenler-sınırlar)
12. [Geliştirici için: kod nerede?](#12-geliştirici-için-kod-nerede)

---

## 1. Sade sürümde ne var?

Sol menüde sadece iki ekran var:

| Menü | Ne işe yarar |
|---|---|
| **Üretim Holleri** | Hollerdeki iş emirlerini listeler. Buradan iş emrinin **Akış Tahtası**'na geçilir. |
| **Denetim Çağrıları** | Denetimcinin ekranı. Operatörlerin "Denetimciyi çağır" istekleri buraya düşer. |

Akış Tahtası ve Üretim Kalite Kontrol ekranları menüde görünmez; bağlantılarla açılır
(iş emrindeki **ENG Live →** düğmesi, tahtadaki mikroskop simgesi).

Tam sürümle **kodu aynıdır**; tek fark menüdür (`app.js` içindeki `MENU`). Tam sürüm GitHub'da `surum-tam` dalında.

## 2. Nasıl açılır?

- **Render'dan:** Render'a kurulduktan sonra verilen adres (ör. `https://planflow-klon-sade.onrender.com`). Kurulum: [Bölüm 10](#10-rendera-kurulum).
- **Bilgisayardan:** depoyu indirip `index.html` dosyasını tarayıcıda açmak yeterli. Kurulum, sunucu, veritabanı gerekmez.

## 3. Üretim Holleri

![Üretim Holleri: hol seçilince o holün iş emirleri listelenir](gorseller/01-hol-listesi.png)

- Üstteki sekmeler: **Aktif / Bekleyen / Tamamlanan** iş emirleri.
- Her iş emri kartında sipariş, ürün, ilerleme çubuğu, teslim tarihi ve **son işlem** bilgisi var.
- **ENG Live →** düğmesi iş emrinin **Akış Tahtası**'nı açar.
- Hol-1'in en üstünde sabit bir deneme iş emri vardır: **İE-2026-TEST-TESVIYE** (Aslan Parçası, 100 adet, 12 adımlık rota).
  Bu kılavuzdaki bütün görseller bu iş emrinden alındı.

## 4. Akış Tahtası: renkler ve sütunlar

![Akış Tahtası: her sütun rotadaki bir operasyon](gorseller/02-akis-tahtasi.png)

**Üst kısım:** iş emri numarası, hedef / hammadde / işlemde / üretilen / fire sayıları ve tahmini bitiş.
Sağ üstte **Denetimciyi çağır**, kurallar (**?**), kalite ekranı (mikroskop) ve geçmiş düğmeleri var.

**Her sütun** iş emrinin rotasındaki bir operasyondur (`#1`, `#2`, … sırası rotanın sırasıdır).
Sütunun rengi, operatörün o sütunda **işlem yapıp yapamayacağını** söyler:

| Görünüm | Anlamı | Operatör ne yapabilir? |
|---|---|---|
| **Beyaz, mavi üst kenar** | Açık üretim operasyonu | Kart açar, durumunu değiştirir, böler, taşır, yeni kart oluşturur |
| **Beyaz, yeşil üst kenar** | Açık ve içinde **Üretimde** kart var | Aynı |
| **Gri, başlıkta "DEVRE DIŞI"** | Tesviye, kalite ve fason sütunları | **Hiçbir şey** — kart açılmaz, sürüklenmez, bırakılmaz, düğmeler pasif |
| **Gri, başlıkta "🔒 KİLİTLİ"** | Tesviye'ye gönderildikten sonra kilitlenen operasyonlar | **Hiçbir şey** (bkz. [Bölüm 7](#7-gönderdikten-sonra-kilit)) |

> **Neden gri sütunlar kapalı?** Operatörün kendi basacağı yer olmadığını anlaması için.
> Kalite kararları **Üretim Kalite Kontrol** ekranından verilir; Tesviye'ye geçiş ise bir önceki sütundaki
> **"Hepsini Tesviyeye Gönder"** düğmesiyle yapılır.

## 5. Kartlar

Her **kart** bir parça partisidir (ör. "100 adet"). Kartın durumu üç adımdır:

**Üretime hazır → Üretimde → Tamamlandı** (ayrıca hurdaya ayrılanlar **FİRE (HURDA)** bölümünde görünür).

Açık bir sütundaki karta tıklayınca kart penceresi açılır:

![Kart penceresi: atama, durum ve üretim aksiyonları](gorseller/03-kart-penceresi.png)

| Bölüm | Ne yapar |
|---|---|
| **Atama** | Karta tezgah ve kişi atanır. |
| **Durum** | Üretime hazır / Üretimde / Tamamlandı arasında geçiş. |
| **Kaliteye gönder** | Tamamlanan karttan numune ayırıp kalite sütununa gönderir. |
| **Böl** | Kartı iki karta ayırır (ör. 100 → 60 + 40). |
| **Birleştir** | Aynı sütundaki iki kartı birleştirir. |
| **Fire ekle** | Bir kısmı hurdaya ayırır. |
| **Taşı** | Kartı **sadece sıradaki adıma** taşır (adım atlanamaz). Geri taşımada sebep sorulur, kart "PLAN DIŞI" olur. |

Kartlar sütunlar arasında **sürükle-bırak** ile de taşınabilir (sadece açık sütunlar arasında).

## 6. Tesviye'ye gönderme kuralı

Tesviye'ye geçiş tahtadaki **en sıkı kuraldır**. Sadece Tesviye'den hemen önceki üretim sütununda
(bu iş emrinde **#3 Talaşlı İmalat 5 Eksen 2. Operasyon**; aradaki "Üretim Kontrol" numune kalitesi sayılmaz)
**"Hepsini Tesviyeye Gönder (X adet)"** düğmesi çıkar. X, o sütundaki toplam adettir.

**Düğme şu durumlarda gri ve basılamaz** — sebep düğmenin altında yazar:

| Sebep (ekranda yazan) | Ne demek |
|---|---|
| Gönderilecek kart yok | Sütunda kart yok. |
| Önceki operasyonlarda bitmemiş parça var | #1 veya #2'de hâlâ hurda olmayan kart var. Önce hepsi buraya gelmeli. |
| Bu operasyonda bitmemiş kart var (N kart · X adet) | Bu sütunda **Üretime hazır** ya da **Üretimde** kart var. Hepsi **Tamamlandı** olmalı. |
| Kalitede bekleyen numune var | Bu sütundan kaliteye ayrılmış, sonucu bekleyen ya da teslim alınmamış numune var. |

![Düğme pasif: sütunda 40 adet hâlâ Üretimde](gorseller/04-tesviye-dugmesi-pasif.png)

Sütundaki bütün kartlar **Tamamlandı** olunca düğme mavi ve basılabilir olur.
Birden fazla kart varsa altında **"N kart tek kartta birleşecek"** uyarısı çıkar:

![Düğme aktif: 60 + 40 adet tamamlandı, iki kart birleşecek](gorseller/05-tesviye-dugmesi-aktif.png)

Düğmeye basınca **her zaman onay penceresi** açılır (gönderim geri alınamaz):

![Onay penceresi: kartlar, toplam adet ve kilitlenecek operasyonlar](gorseller/06-onay-penceresi.png)

- Sütundaki **bütün kartlar Tesviye'de tek kart** olur; adet toplamdır (60 + 40 = 100).
- Pencere hangi operasyonların **kilitleneceğini** açıkça yazar.
- **Vazgeç** hiçbir şeyi değiştirmez. **Birleştir ve Gönder** (tek kartta **Gönder ve kilitle**) gönderir.
- Tesviye'deki yeni kart **Üretime hazır** başlar; geçiş plan içidir ("plan dışı" işaretlenmez).
- Geçmişe tek satır düşer: `Tesviye'ye gönderildi · <kaynak> → Tesviye · N kart birleşti · X adet`.

## 7. Gönderdikten sonra: kilit

Gönderim yapıldığı anda **Tesviye'den önceki bütün operasyonlar griye düşer ve kilitlenir**,
üst çubukta **"🔒 Düzenleme kilitli"** yazar:

![Kilitli tahta: #1–#4 gri ve KİLİTLİ, iş Tesviye'de](gorseller/07-kilitli-tahta.png)

Kilitliyken:

- Kilitli sütunlarda kart **açılmaz, taşınmaz**, o sütunlara kart **bırakılamaz**, yeni kart oluşturulamaz.
- Kilitli sütundaki karta başka yerden (ör. yan panelden) ulaşılırsa pencere **salt okunur** açılır.
- **İş emrinin düzenleme yetkisi kalkar:** Üretim Holleri ekranında **Durum Güncelle** pasif olur,
  rota (operasyon listesi ve süreler) değiştirilemez, kartta **🔒 KİLİTLİ** rozeti çıkar:

![Hol ekranında kilitli iş emri: Durum Güncelle ve rota kapalı](gorseller/11-kilitli-is-emri.png)

Kilidi **sadece denetimci** açabilir ([Bölüm 8](#8-denetimciyi-çağır-ve-denetimci-ekranı)).

## 8. Denetimciyi çağır ve denetimci ekranı

### Operatör tarafı

Akış Tahtası'nın üst çubuğundaki **Denetimciyi çağır** düğmesi bir pencere açar. Sebep **seçilir** ya da **yazılır**
(ikisi birden de olur; "Diğer" seçilirse yazmak zorunludur):

![Denetimciyi çağır penceresi: sebep seçimi ve açıklama](gorseller/08-denetimci-cagir.png)

Hazır sebepler: Kalite / ölçü problemi · Yanlış operasyona gönderildi · Adet / kart hatası ·
Kilitli işlemde düzeltme gerekiyor · Tezgah arızası · Malzeme / hammadde eksik · Diğer.

Gönderince tahtanın üstünde çağrının durumu görünür (**bekleniyor → görüldü**), istek iş emrinin geçmişine de yazılır:

![Çağrı sonrası üst çubuk: "Denetimci çağrıldı · bekleniyor"](gorseller/09-cagri-sonrasi-ust-cubuk.png)

### Denetimci tarafı

Denetimcinin ekranına **anlık bildirim** düşer (sağ üstte, kapatılana kadar durur) ve çağrı
**Denetim Çağrıları** listesine eklenir:

> **Mertkan Sadic** Hol-1'den sizi çağırıyor · **İE-2026-TEST-TESVIYE** iş emrinde problem var

![Denetimci ekranı: anlık bildirim ve çağrı listesi](gorseller/10-denetimci-ekrani.png)

| Düğme | Ne yapar |
|---|---|
| **Akış tahtasında aç** | İlgili iş emrinin tahtasına gider. |
| **Görüldü** | Çağrıyı "görüldü" yapar; operatörün tahtasında "görüldü" yazar. |
| **Kilidi aç** | (Sadece iş emri kilitliyse) Kilidi kaldırır: kilitli operasyonlar ve iş emri yeniden düzenlenebilir olur. Onay sorar. |
| **Çözüldü** | Çağrıyı kapatır, **Çözülen** sekmesine taşır; operatörün tahtasındaki uyarı kalkar. |

Üst çubuktaki **zil** simgesinde yeni çağrı sayısı görünür; zile tıklamak bu ekranı açar.

## 9. Baştan sona örnek akış

1. **Üretim Holleri → Hol-1 →** İE-2026-TEST-TESVIYE → **ENG Live →** (tahta açılır, 100 adet #1'de "Üretime hazır").
2. #1'deki kartı **Tamamlandı** yap, **#2**'ye sürükle (ya da kart penceresinden **Taşı**). #2'de de Tamamlandı yap, **#3**'e taşı.
3. #3'te iş bölündüyse (ör. 60 + 40) hepsini **Tamamlandı** yap. #1 ve #2 boş olmalı.
4. #3'teki **Hepsini Tesviyeye Gönder (100 adet)** → pencerede kontrol et → **Birleştir ve Gönder**.
5. Tesviye'de 100 adetlik tek kart oluşur; #1–#4 **kilitlenir**.
6. Bir sorun çıkarsa: **Denetimciyi çağır** → sebep seç / yaz → **Denetimciye gönder**.
7. Denetimci **Denetim Çağrıları**'nda çağrıyı görür → **Görüldü** → gerekiyorsa **Kilidi aç** → işi düzeltir → **Çözüldü**.

> **Denemeyi sıfırla:** Akış Tahtası'ndaki bu düğme bütün iş emirlerini örnek veriye döndürür ve çağrıları siler.
> Sadece deneme içindir.

## 10. Render'a kurulum

Uygulama düz HTML/JS olduğu için Render'da **Static Site** (ücretsiz) olarak çalışır; derleme yoktur.
Depodaki `render.yaml` dosyası ayarları hazır tutar.

**Gerekenler:** bir Render hesabı (GitHub ile giriş yapılabilir) ve GitHub deposuna erişim
(`mertkansadic/planflow-klon`; depo sahibi değilseniz Render'a bağlamak için depoya erişiminiz olmalı).

### Yol A — Blueprint ile (önerilen, ayarlar otomatik)

1. <https://dashboard.render.com> → **New +** → **Blueprint**.
2. GitHub hesabını bağla ve **mertkansadic/planflow-klon** deposunu seç.
3. Dal (branch) olarak **`surum-sade`** seç. Render, daldaki `render.yaml`'ı okur ve
   `planflow-klon-sade` adlı bir static site gösterir.
4. **Apply** → birkaç dakika içinde site yayında olur. Adres sitenin sayfasında yazar
   (ör. `https://planflow-klon-sade.onrender.com`).

### Yol B — Elle Static Site

1. **New +** → **Static Site** → depoyu seç.
2. Ayarlar:

   | Alan | Değer |
   |---|---|
   | Branch | `surum-sade` |
   | Root Directory | (boş) |
   | Build Command | `echo ok` (derleme yok) |
   | Publish Directory | `.` |

3. **Create Static Site**.

### Güncelleme

`surum-sade` dalına yeni bir commit gönderildiğinde Render siteyi **kendiliğinden** yeniden yayınlar.
Tarayıcı eski dosyayı göstermesin diye `render.yaml` önbelleği kapatır; yine de eski görünürse **Ctrl+F5**.

## 11. Bilinmesi gerekenler (sınırlar)

Bu bir **çalışma kopyasıdır (prototip)**; gerçek sunucusu ve veritabanı yoktur. Render'a kurmak bunu değiştirmez:

- **Veri tarayıcıda tutulur** (localStorage). Her bilgisayar / tarayıcı **kendi kopyasını** görür.
  Bir operatörün yaptığı değişiklik başka bir bilgisayarda görünmez.
- **Denetimci bildirimi sadece aynı tarayıcının sekmeleri arasında** çalışır. Operatör ve denetimci
  **farklı bilgisayarlardaysa çağrı karşı tarafa gitmez.** Gösterim için: aynı tarayıcıda bir sekmede
  Akış Tahtası, diğer sekmede **Denetim Çağrıları** açılır. Gerçek kullanım için bir sunucu (API + veritabanı) gerekir.
- **Kullanıcı sabittir:** herkes "Mertkan Sadic" olarak görünür (giriş / yetki sistemi yok; `data.js` içindeki `KULLANICI`).
  "Denetimci" ayrı bir hesap değil, **Denetim Çağrıları ekranını kullanan kişidir.**
- Örnek iş emirleri, müşteriler ve personel **sahte veridir**; gerçek bilgi girilmemelidir.

## 12. Geliştirici için: kod nerede?

| Dosya | İçerik |
|---|---|
| `index.html` | Sayfa iskeleti; dosyaları sırayla yükler. |
| `app.js` | Menü (`MENU` — sade sürümde iki öğe), sayfa yönlendirme (`#sayfa/parametre`). |
| `akis-veri.js` | **Kurallar ve veri:** kart işlemleri, `tesviyeyeGonder()`, kilit (`wo.kilit`, `kilitAcik`, `woDuzenlenebilir`), denetim çağrıları (`denetimciCagir`, `denetimDurum`, `woKilitAc`). |
| `akis.js` | **Ekranlar:** hol detayı, Akış Tahtası, kart penceresi, onay pencereleri, Denetim Çağrıları ekranı, zil ve anlık bildirim. Devre dışı sütun kuralı: `sutunPasif()`. |
| `style.css` | Görünüm; renkler en üstte `:root` içinde. |
| `render.yaml` | Render static site ayarı. |

Kurallar hem ekranda hem veri katmanında kontrol edilir: düğme gizlense bile `akis-veri.js`
içindeki fonksiyonlar kilitli / kurala aykırı işlemi reddeder ve sebebini ekrana yazar.

Ayrıntılı kural listesi: `README.md` ("Akış Tahtası nasıl çalışır") ve tahtadaki **?** düğmesi.
