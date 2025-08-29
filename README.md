# LingoLyrics

## Proje Amacı ve Özeti

LingoLyrics, kullanıcıların Spotify üzerinden seçtikleri şarkıların sözlerini (Genius API ile) çekip, bu sözleri satır satır en az üç dile (ör. İngilizce, Türkçe, İspanyolca) çevirerek ekranda alt alta gösteren bir web uygulamasıdır. Amaç, müzikle birlikte dil öğrenmeyi eğlenceli hale getirmektir.

---

## Kullanılacak API’ler ve Ücretsiz Alternatifler

1. **Spotify API**
   - Şarkı arama ve seçme için kullanılır.
   - [Spotify Developer](https://developer.spotify.com/documentation/web-api/)
   - Ücretsizdir, ancak bir Spotify hesabı ve uygulama kaydı gerektirir.

2. **Genius API**
   - Şarkı sözlerini almak için kullanılır.
   - [Genius API](https://docs.genius.com/)
   - Ücretsizdir, API anahtarı gerektirir.

3. **Ücretsiz Translate API Alternatifleri**
   - [LibreTranslate](https://libretranslate.com/) (API anahtarsız, ücretsiz ve açık kaynak)
   - Google Translate’in resmi API’si ücretlidir, ancak LibreTranslate ücretsizdir ve kolayca entegre edilebilir.

---

## Teknoloji ve Araçlar

- **Backend:** Node.js (Express.js)
- **Frontend:** React.js (isteğe bağlı Next.js)
- **API İletişimi:** Axios veya Fetch
- **Çevre Değişkenleri:** .env dosyası ile API anahtarları yönetimi

---

## Kurulum ve Geliştirme Adımları

1. **API Anahtarlarını Al**
   - Spotify ve Genius için ücretsiz hesap oluşturup API anahtarlarını al.

2. **Backend Kurulumu**
   - Node.js projesi başlat.
   - Express.js ile temel sunucu oluştur.
   - Spotify ve Genius API ile bağlantı kur.
   - LibreTranslate ile çeviri fonksiyonu ekle.

3. **Frontend Kurulumu**
   - React projesi başlat.
   - Şarkı arama, seçme ve sözleri gösterme arayüzü oluştur.
   - Backend’den alınan verileri ekranda göster.

4. **Entegrasyon**
   - Frontend ve backend’i birbirine bağla.
   - Kullanıcıdan gelen istekleri backend’e ilet, sonuçları frontend’de göster.

---

## Yapılacaklar Listesi (Roadmap)

- [ ] Spotify API ile şarkı arama fonksiyonu
- [ ] Genius API ile şarkı sözlerini çekme
- [ ] LibreTranslate ile satır satır çeviri
- [ ] Backend API endpoint’leri oluşturma
- [ ] React frontend ile arayüz geliştirme
- [ ] Frontend ve backend entegrasyonu
- [ ] Kullanıcı deneyimi iyileştirmeleri

---

## Notlar

- Tüm API anahtarlarını `.env` dosyasında sakla, kodda paylaşma.
- Geliştirme sırasında ücretsiz API kotalarına dikkat et.
- LibreTranslate’in kendi public endpoint’i yavaş olabilir, istersen Docker ile kendi sunucunu kurabilirsin.

---

**Başlamak için:**  
1. `backend` klasöründe Node.js/Express projesi başlat.  
2. Spotify ve Genius API anahtarlarını alıp `.env` dosyasına ekle.  
3. İlk olarak Spotify API ile şarkı arama fonksiyonunu yaz.

---

Her adımda Cursor Agent’a “şimdi şu adımı yapalım” diyerek ilerleyebilirsin!




