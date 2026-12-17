# Atlas çevrimiçi test sunucusu

Canlı oyun: https://atlas-dunya-test-fk.onrender.com

Android 0.6 test APK'sında bu adres hazır tanımlıdır. İki telefonda farklı kullanıcı adı seçip Çevrimiçi düello menüsünden birbirinizi davet edebilirsiniz.

İki gerçek oyuncu aynı soru için ortak 10 saniye kullanır. Cevaplar, zaman aşımı, seri bonusları ve toplam maç puanı sunucuda hesaplanır. Yanıtı ve açıklamayı iki cevap da kilitlenmeden istemciye göndermez. Beş turdan sonra arkadaşlar yeniden davet göndererek sınırsız rövanş oynayabilir.

## Çalıştırma

Node.js 22 veya 24 gerekir. Üçüncü taraf paket bağımlılığı yoktur.

```sh
npm test
npm start
```

Sunucu `0.0.0.0:$PORT` üzerinde dinler. PORT verilmezse 3000 kullanılır. Sağlık kontrolü `GET /health` yoludur. `/` adresi aynı oyunun tarayıcı sürümünü açar.

## Render ücretsiz test kurulumu

- Kaynak: Bu dizinin GitHub deposu, `main` dalı.
- Tür: Web Service / Node.
- Compute plan: Free.
- Build: `node --test server.test.cjs`.
- Start: `npm start`.
- Health check: `/health`.
- Bölge: Frankfurt.

Oluşan gerçek HTTPS servis adresi APK derlemesinde `ATLAS_SERVER_URL` olarak gömülür. APK içindeki sunucu ayarı ekranından daha sonra da değiştirilebilir. API anahtarı APK'ya veya kaynak koduna konmaz.

## Test sınırları

Hesaplar, oturumlar, arkadaşlıklar ve çevrimiçi sıralama bellektedir; sunucu yeniden başlarsa sıfırlanabilir. Bu ilk sürümde kalıcı bulut kullanıcı hesabı, parola kurtarma ve gerçek ödeme bulunmaz. Cihazdaki yerel profil ve toplamları ayrıca saklanır. Üretim için kalıcı veritabanı ve hesap kurtarma eklenecek.

Kullanıcı adı sunucuda benzersizdir. Kayıtta cihazın özel depolamasında tutulan rastgele bir bearer oturum belirteci üretilir. Var olan kullanıcı adına başka cihaz yeni oturum açamaz; bu test sürümünde hesap taşıma yapılmaz.

Sesli sorularda iki oyuncu da Dinle'ye bastıktan sonra ortak sayaç başlar. Biri 15 saniye içinde sesi açmazsa o oyuncu cevap vermemiş sayılır; dinleyen oyuncunun 10 saniyesi başlar.

API; geç cevap, başka oyuncunun odasına erişim, eski soru kimliği ve yeniden puan yazdırma girişimlerini reddeder. Canlı sıralama yalnızca bu test sunucusundaki oturum toplamlarını gösterir.
