/**
 * Aylık burç yorumları, Ocak 2027, Turkish. Written natively for readers in Turkey from the same
 * computed sky and the same key days as the German issue (de-2027-01.ts), not translated word for
 * word. Every dated statement follows from the computed sky of January 2027
 * (src/features/astro/monthly/sky.ts, Central European Time; Turkey time TSİ = CET + 2 hours, and
 * every event below falls on the same calendar day in Turkey) and is checked in
 * src/features/astro/monthly/content.test.ts:
 *   7 Ocak   Venus moves from Scorpio into Sagittarius (09:53 CET); New Moon in Capricorn
 *            (21:25 CET = 23:25 TSİ)
 *   10 Ocak  Mars stations retrograde at 10° Virgo (14:01 CET), until spring
 *   13 Ocak  Mercury moves from Capricorn into Aquarius (07:06 CET)
 *   15 Ocak  First Quarter Moon in Aries
 *   20 Ocak  Sun enters Aquarius (08:29 CET)
 *   22 Ocak  Full Moon in Leo (13:17 CET = 15:17 TSİ)
 *   29 Ocak  Last Quarter Moon in Scorpio
 *   all month: Jupiter retrograde in Leo (since mid-December), Uranus retrograde in Gemini,
 *   Saturn and Neptune in Aries, Pluto in Aquarius.
 *   Moon in the signs: Scorpio 1–3, Sagittarius 3–6, Capricorn 6–8, Aquarius 8–11, Pisces 11–13,
 *   Aries 13–16, Taurus 16–18, Gemini 18–20, Cancer 20–22, Leo 22–24, Virgo 24–26, Libra 26–28,
 *   Scorpio 28–31, Sagittarius from 31.
 * "Evler" are whole-sign solar houses counted from the sun sign, as in German. Sign names take the
 * "burcunda / burcuna" construction; suffixes on names use the typographic apostrophe ’.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "-ebilir", "davet ediyor", never "kesinlikle olacak". Informal "sen".
 */
import type { MonthlyIssue } from './index'

export const TR_2027_01: MonthlyIssue = {
  key: '2027-01',
  year: 2027,
  month: 1,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Ocak 2027 senin burcun için nasıl geçecek? Burada 12 burcun hepsi için aylık burç yorumlarını bulursun: aşk, kariyer ve para, iç dengen ve ayın önemli günleri. Tarihler astronomik olarak hesaplanmıştır; yorum ise bir kehanet değil, düşünmen için bir davettir.',
  hubOverview: [
    'Ocak, Güneş Oğlak burcundayken başlıyor ve 7 Ocak’ta Türkiye saatiyle 23.25’te (Orta Avrupa saatiyle 21.25) aynı burçta yeni ay oluşuyor. Yılın başına çok yakışan bir tablo: Oğlak düzeni, bağlılığı ve uzun soluklu çabayı temsil eder. Aynı gün Venüs Akrep’ten çıkıp Yay burcuna geçiyor. Aşkta ve dostlukta hava daha açık, daha meraklı ve daha hafif bir hâl alıyor.',
    'Ayın en belirgin dönüm noktası 10 Ocak’ta geliyor: Mars 10° Başak’ta duruyor ve ardından geri harekete başlıyor; ilkbahara kadar da geri kalacak. Mars geri giderken işler çoğu zaman planlandığından yavaş ilerler. Bu yüzden her hafta yeni bir şeye başlamak yerine yarım kalanı gözden geçirmenin tam zamanı. Jüpiter Aralık ortasından beri Aslan burcunda geri hareket ediyor, Uranüs de İkizler burcunda geri. Genel olarak bu ay hızlı çıkışlardan çok muhasebeye uygun.',
    'Ayın ikinci yarısında gökyüzü Kova burcuna dönüyor: Merkür 13 Ocak’ta, Güneş 20 Ocak’ta bu burca geçiyor. Sohbetler, fikirler ve topluluk duygusu öne çıkıyor. 22 Ocak’ta Aslan burcundaki dolunay buna bir karşı ağırlık oluşturuyor ve basit bir soru soruyor: Kendine ve kalbine ne kadar yer açıyorsun? 29 Ocak’ta Akrep burcunda oluşan son dördünle ay daha sakin bir tonda kapanıyor.',
  ],
  signs: {
    aries: {
      description:
        'Koç burcu Ocak 2027 aylık burç yorumu: Satürn burcunda, yeni ay kariyer evinde, Mars geri hareket ediyor. Aşk, kariyer, iç denge ve önemli günler.',
      teaser: 'Oğlak burcundaki yeni ay kariyerini hareketlendirirken yönetici gezegenin Mars 10 Ocak’tan itibaren geri vitese takıyor.',
      overview: [
        'Ocak ayın iki güçlü imza taşıyor: 7 Ocak’taki yeni ay onuncu evine, yani kariyer, hedefler ve itibar alanına düşüyor; Satürn ise bütün ay senin burcunda. İkisi de sorumluluktan söz ediyor. Mesele hızlıca bir sonuca koşmak değil; bu yıl adını neyin arkasına koymak istediğine dürüstçe karar vermek.',
        'Tam da yönetici gezegenin Mars, 10 Ocak’ta Başak burcunda, günlük iş ve rutinler evinde geri harekete başlıyor. Hemen harekete geçmeyi seven bir burç için bu gerçek bir sabır sınavı. Aynı anda her şeyi yapmaya kalktığında motorun tekler gibi olduğunu fark edebilirsin. Bu ayın önerisi: önce düzenini toparla, sonra hızlan.',
      ],
      love: [
        '7 Ocak’a kadar Venüs Akrep burcunda, yakınlık ve derin bağlar evinde ilerliyor. Yılın ilk günleri bu yüzden yoğun geçebilir; sohbetler alışkın olduğundan daha derine inebilir. Ardından Venüs, senin gibi bir ateş burcu olan Yay’a geçiyor: Aşk hafifliyor, macera ruhu kazanıyor; birlikte plan yapmak, yolculuk ya da yeni fikirler cazip geliyor. Bekârsan, bambaşka bir dünyadan gelen insanlar ilgini çekebilir.',
        '22 Ocak’ta Aslan burcundaki dolunay flört, oyun ve gönül eğlencesi evini aydınlatıyor. Jüpiter orada geri hareket ettiği için eski bir duygu ya da unuttuğun bir heves yeniden su yüzüne çıkabilir. Bunlardan hangisinin bugün hâlâ canlı olduğuna bak.',
      ],
      career: [
        'İş hayatında 7 Ocak’taki yeni ay senin başlangıç noktan. İlk heyecan geçtiğinde de ayakta kalacak bir hedef belirle. Burcundaki Satürn parlak çıkışları değil, istikrarı ödüllendiriyor. Mars rutinler evinde geri giderken yeni işler üstlenmeden önce yarım kalan dosyaları kapatmak akıllıca olur.',
        '13 Ocak’tan itibaren Merkür Kova burcunda, yani arkadaşlıklar ve sosyal çevre evinde. Ekipte yapılan bir sohbet ya da bir gruptan tanıdığın biri yeni bir fikri tetikleyebilir. Para konusunda bu ay anlık alışverişten çok genel tabloyu görmek işine yarar.',
      ],
      wellbeing: [
        'Mars senin iç motorun; geri gittiğinde enerjin frenlenmiş gibi gelebilir. Buna karşı savaşmak yerine, sana gerçekten uyan gün ritmini keşfetmeyi dene. Bu ay birkaç küçük ve düzenli alışkanlık, büyük çıkışlardan çok daha fazla destek olur.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Oğlak burcunda yeni ay', text: 'Yeni ay kariyer evinde: Yılın hedefini tek bir cümleyle yazmak için güzel bir akşam.' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'Yönetici gezegenin içe dönüyor. Günlük işlerden hangilerinin önce bitmek istediğine bak.' },
        { date: '2027-01-15', title: 'Koç burcunda ilk dördün', text: 'Ay senin burcunda: Ne istediğini daha net hissediyorsun ve ilk adımı atmaya cesaret edebilirsin.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Neşe, flört ve yaratıcılık ışık altında. Sana sadece keyif veren bir şeyi kendine hediye et.' },
      ],
    },
    taurus: {
      description:
        'Boğa burcu Ocak 2027 aylık burç yorumu: Venüs ilişkiler evinde, Merkür ve Güneş kariyer evinde, dolunay evde. Aşk, kariyer, para ve önemli günler.',
      teaser: 'Ocak seni Oğlak’taki yeni ayın geniş ufkundan, Merkür ve Güneş Kova burcuna geçtiğinde iş hayatında daha görünür olmaya taşıyor.',
      overview: [
        '7 Ocak’taki Oğlak yeni ayı dokuzuncu evine, yani eğitim, yolculuk ve dünya görüşü alanına düşüyor. Bir toprak burcu olarak bu enerjiyle kendini rahat hissedersin: Söz konusu olan, ayağı yere basan sağlam planlar. Belki bu yıl ufkunu genişletecek bir şey öğrenmek ya da uzun zamandır seni çağıran bir yere sonunda gitmek istiyorsun.',
        'Ayın ikinci yarısında ağırlık merkezi değişiyor. Merkür 13 Ocak’ta kariyer evine geçiyor, Güneş de 20 Ocak’ta onu izliyor. Birden daha görünür oluyorsun ve başkaları ne planladığını merak ediyor. Aynı zamanda 22 Ocak’ta Aslan burcundaki dolunay, evinin ve ailenin de ilgi beklediğini hatırlatıyor.',
      ],
      love: [
        'Yönetici gezegenin Venüs ayı karşıt burcun Akrep’te, yani ilişkiler evinde açıyor. Ocak’ın ilk günleri ilişkileri yoğunlaştırabilir; istekler ve beklentiler üzerine açık bir konuşma sevdiğinle arandaki mesafeyi kısaltabilir. 7 Ocak’tan itibaren Venüs Yay burcuna, sekizinci evine geçiyor: Güven, yakınlık ve paylaştıklarınız merkeze yerleşiyor.',
        'Mars 10 Ocak’tan itibaren flört ve gönül keyifleri evinde geri ilerliyor. Yeni başlamış bir hikâye biraz sabır isteyebilir. Bekârsan, geçmişten biri yeniden karşına çıkabilir. Bunun bir yere varıp varmayacağına hemen karar vermek zorunda değilsin.',
      ],
      career: [
        '13 Ocak’tan itibaren Merkür Kova burcunda, onuncu evinde. Fikirlerini sunmak ya da yöneticinle izlemek istediğin yol hakkında konuşmak için iyi bir dönem. 20 Ocak’tan sonra Güneş de oraya yerleşince mesleki profilin ağırlık kazanıyor. Birinin fark etmesini sessizce beklemek yerine neyin üzerinde çalıştığını göster.',
        'Parada ortak harcamalara bakmakta fayda var: Yay burcundaki Venüs paylaşılan kaynaklar alanını harekete geçiriyor. Açık soruları erkenden netleştirmek ilişkini de rahatlatır.',
      ],
      wellbeing: [
        'Aslan burcundaki dolunay, Jüpiter’in geri hareket ettiği ev ve aile alanına düşüyor. Kimsenin senden bir şey beklemediği bir sığınak özlüyor olabilirsin. Sakin akşamlar, toparlanmış bir oda ya da sevdiklerinle uzun bir sofra bu ay sana şaşırtıcı ölçüde güç verebilir.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venüs Yay burcuna geçiyor', text: 'Yönetici gezegenin karşıt burcundan ayrılıyor. İlişkilerinde artık dengeden çok güven önemli.' },
        { date: '2027-01-13', title: 'Merkür Kova burcuna geçiyor', text: 'Mesleki planlarını konuşmak kolaylaşıyor. Ne söylemek istediğini önceden hazırla.' },
        { date: '2027-01-17', title: 'Ay senin burcunda', text: 'Sana iyi gelen şeyi net hissettiğin bir gün. Onu biraz da kendine ayır.' },
        { date: '2027-01-20', title: 'Güneş Kova burcuna geçiyor', text: 'Dört hafta boyunca kariyerin sahnenin ortasında. Neyle tanınmak istiyorsun?' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Ev ve aile ilgi istiyor. Evde geçen bir akşam, ajandadaki her randevudan değerli olabilir.' },
      ],
    },
    gemini: {
      description:
        'İkizler burcu Ocak 2027 aylık burç yorumu: Venüs ilişkiler evinde, Merkür 13 Ocak’tan itibaren Kova’da, Mars evde geri. Aşk, kariyer, önemli günler.',
      teaser: 'Venüs karşıt burcuna geçip ilişkilerini ısıtırken Mars ev ve aile konularında bazı planları yavaşlatıyor.',
      overview: [
        'Senin için yıl, güven, derin bağlar ve ortak kaynaklar alanı olan sekizinci evinde bir yeni ayla başlıyor. 7 Ocak, kime yaslandığına ve kimin sana yaslandığına bakmaya davet ediyor. Konu yüzeysel sohbetler değil, gerçek bağlar; senin gibi bir hava burcu için bu heyecan verici bir deneyim olabilir.',
        'Yönetici gezegenin Merkür 13 Ocak’ta yine bir hava burcu olan Kova’ya, yani eğitim, yolculuk ve büyük fikirler evine geçiyor. O andan itibaren düşüncelerin daha özgürce akıyor. Uranüs ise bütün ay senin burcunda geri hareket ediyor: Bir süredir hayatında olan bir değişim artık hızlanmaktan çok sindiriliyor.',
      ],
      love: [
        'Ayın aşk için en güzel anı: 7 Ocak’ta Venüs Yay burcuna, ilişkiler evine geçiyor. Şubat başına kadar orada kalıyor ve tanışmaları kolaylaştırıyor. Bir ilişkideysen, özellikle partnerine daha önce hiç denemediğiniz bir şey önerirsen yeni bir sıcaklık doğabilir. Bekârsan insanlara daha kendiliğinden yaklaştığını fark edebilirsin.',
        '22 Ocak’ta Aslan burcundaki dolunay iletişim evini aydınlatıyor. Uzun süredir havada asılı kalan bir konuşma artık yapılmak istiyor. Ne düşündüğünü söyle ve karşındakinin gerçekte ne duyduğunu sor.',
      ],
      career: [
        '13 Ocak’tan itibaren Merkür Kova burcundayken yeniliğe olan iştahın artıyor: bir kurs, bir eğitim ya da uluslararası bir proje. 20 Ocak’tan sonra Güneş de bu alana katılıyor. Yine de hangi planları gerçekten hayata geçirmek istediğini kontrol et; çünkü çoğu zaman fikirlerin zamanından fazla.',
        'Parada Oğlak burcundaki yeni ay gözünü ortak olana çeviriyor: sözleşmeler, bölüşülen masraflar, ortaklarla yapılan anlaşmalar. Yılın başında sakin kafayla yapılacak bir hesap seni pek çok dertten kurtarabilir.',
        'Satürn bütün ay Koç burcunda, arkadaşlıklar ve sosyal ağlar evinde duruyor. Artık çok sayıda yüzeysel tanıdık yerine birkaç güvenilir bağlantı daha değerli. Hangi gruplarda gerçekten emek vermek istediğini, hangilerinde yalnızca alışkanlıktan kaldığını kendine sor.',
      ],
      wellbeing: [
        'Mars 10 Ocak’ta Başak burcunda, ev ve aile evinde geri harekete başlıyor. Evle ilgili planlar gecikebilir, eski aile gerginlikleri kısa bir süre için yüzeye çıkabilir. Sakin bir köşe düşüncelerini toparlamana yardımcı olur. Kafanın ne zaman fazla dolduğunu fark et ve o anlarda kendine gerçek bir sessizlik tanı.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venüs Yay burcuna geçiyor', text: 'Venüs karşıt burcuna geliyor. İlişkilerin birkaç hafta boyunca rüzgârı arkasına alıyor.' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'Evde her şey plana uymuyor. Tadilatları aceleye getirmektense ertele.' },
        { date: '2027-01-13', title: 'Merkür Kova burcuna geçiyor', text: 'Yönetici gezegenin bir hava burcunda: Öğrenmek, okumak ve fikir alışverişi sana çok kolay geliyor.' },
        { date: '2027-01-19', title: 'Ay senin burcunda', text: 'Meraklı ve konuşkansın. Günü sana ilham veren buluşmalar için kullan.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Açık bir söz, uzun süre söylenmeden kalanı netleştirebilir.' },
      ],
    },
    cancer: {
      description:
        'Yengeç burcu Ocak 2027 aylık burç yorumu: yeni ay ilişkiler evinde, dolunay ve Jüpiter para evinde, Mars geri. Aşk, kariyer, para ve önemli günler.',
      teaser: 'Karşıt burcun Oğlak’taki yeni ay ilişkilerini, Aslan burcundaki dolunay ise maddi konularını merkeze alıyor.',
      overview: [
        '7 Ocak’taki yeni ay karşıt burcun Oğlak’ta oluşuyor. Senin için bu, ilişkilerin yeni ayı: partnerlik, yakın dostluklar ve iş birlikleri. Hangi bağların seni taşıdığını, nerede aldığından fazlasını verdiğini merak ediyor olabilirsin. Bu sert kararlar için bir sebep değil, ama netlik kazanmak için güzel bir an.',
        'İki hafta sonra, 22 Ocak’ta dolunay Aslan burcunda, para ve öz değer evinde parlıyor. Jüpiter Aralık ortasından beri orada geri hareket ediyor. İkisi de seni kendi değerini yalnızca rakamlarla değil, başkalarına verdiklerinle ve kendine tanıdıklarınla da ölçmeye davet ediyor.',
      ],
      love: [
        'Yeni ay ilişkiler evindeyken ve Merkür de 13 Ocak’a kadar orada kalırken baş başa konuşmalar özellikle önemli. Yeni yıldan ne dilediğini, zor gelse bile dile getir. 7 Ocak’a kadar Venüs Akrep burcunda, aşk ve keyif evinde: Yılın ilk günleri romantik bir havada geçiyor.',
        'Sonra Venüs Yay burcuna, günlük iş ve düzen evine geçiyor. Aşk daha gündelik ama daha az değerli olmayan bir hâl alıyor: Küçük jestler, ortak rutinler ve karşılıklı destek artık büyük sözlerden daha ağır basıyor.',
        'Arka planda Uranüs İkizler burcunda, on ikinci evinde geri ilerliyor. Bazen henüz adını koyamadığın duygular belirebilir. Onları karşındakine anlatmadan önce kendine zaman tanı; çoğu zaman ne söylemek istediklerini ancak geriye dönüp bakınca anlarsın.',
      ],
      career: [
        'Satürn bütün ay Koç burcunda, kariyer evinde duruyor. Sana gerçekten hangi sorumluluğu taşımak istediğini soruyor. Mars 10 Ocak’ta iletişim evinde geri harekete başladığında e-postalar, anlaşmalar ve pazarlıklar ağırdan alabilir. Sözleşmeleri iki kez oku ve randevularına biraz pay bırak.',
        'Parada 22 Ocak’taki dolunay bir bilanço anı. Son aylarda ne kazandın ve bunu nereye harcadın? Net bir bakış kaygıdan çok daha fazla işine yarar.',
      ],
      wellbeing: [
        'Merkür 13 Ocak’ta, Güneş 20 Ocak’ta dönüşüm ve derin duygular evin olan sekizinci evine geçiyor. Ayın ikinci yarısında seni sarsan şeyleri sindirmek için kendine daha fazla zaman ayırman gerekebilir. Bir günlük, su kenarında bir yürüyüş ya da güvendiğin biriyle sohbet, yeniden kendine dönmene yardım edebilir.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Oğlak burcunda yeni ay', text: 'Yeni ay ilişkiler evinde: Yanında yürüyen insanlardan ne bekliyorsun?' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'Günlük yazışmalar ve yollar uzayabilir. Sabır seni gereksiz sinirden korur.' },
        { date: '2027-01-21', title: 'Ay senin burcunda', text: 'Duygularına güvenebileceğin bir gün. İç sesini dinle.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Para evinde bilanço: Senin için gerçekten değerli olan ne?' },
      ],
    },
    leo: {
      description:
        'Aslan burcu Ocak 2027 aylık burç yorumu: 22 Ocak’ta burcunda dolunay, Jüpiter geri, Venüs aşk evinde. Aşk, kariyer, para ve ayın önemli günleri.',
      teaser: '22 Ocak’taki dolunay senin burcunda doğuyor ve Venüs aşk hayatını ışıl ışıl yapıyor.',
      overview: [
        'Bu ocak sana özel bir şekilde ait: 22 Ocak’ta dolunay senin burcunda oluşuyor. Genişleme gezegeni Jüpiter de Aslan burcunda ve Aralık ortasından beri geri hareket ediyor. Böylece ay, kendine dönüp bakma zamanına dönüşüyor. Geçen yıl kendini nasıl gösterdin ve bundan sonra nasıl görülmek istiyorsun?',
        '20 Ocak’tan itibaren Güneş karşıt burcun Kova’ya geçiyor. Spot ışığı başkalarına kayıyor: sevgili, ortaklar, müşteriler. Dolunay bu iki kutbu birleştiriyor ve ne kadar yer kapladığını, çevrene ne kadar alan bıraktığını soruyor.',
      ],
      love: [
        '7 Ocak’ta Venüs Yay burcuna, flört, oyun ve aşk evine geçiyor. Senin gibi bir ateş burcu için bu, kışın en güzel gökyüzü düzenlerinden biri. Romantizm, kahkahalar ve son dakika planları kendine yer buluyor. Bekârsan, her şeyi baştan netleştirmek zorunda kalmadan kendini gösterebilirsin.',
        '13 Ocak’tan itibaren Merkür ilişkiler evinde. Ortak gelecekten ya da karşındakinin seni rahatsız eden küçük alışkanlıklarından söz etmek kolaylaşıyor. Konuştuğun kadar özenle dinle.',
      ],
      career: [
        '7 Ocak’taki yeni ay günlük iş ve düzen evine düşüyor. Göz alıcı değil ama faydalı bir başlangıç: Hangi rutinler sana yardım ediyor, hangileri seni yavaşlatıyor? Küçük iyileştirmeler bütün yıl boyunca seni taşıyabilir.',
        'Mars 10 Ocak’ta para evinde geri harekete başlıyor. Büyük alımlar ya da maaş görüşmeleri her zamankinden fazla hazırlık istiyor. Harcamalarına soğukkanlılıkla bak ve sabırsızlığın seni yönlendirmesine izin verme.',
        '20 Ocak’tan itibaren Güneş ortaklıklar evindeyken iş birlikleri açıklığından fayda görüyor. Bir iş ortağıyla ya da müşteriyle eşit düzeyde yapılan bir görüşme, tek başına atılan bir adımdan çok daha fazlasını değiştirebilir. Koç burcunda, eğitim evinde duran Satürn ise hızlı değil derinlemesine öğrenmeyi öneriyor.',
      ],
      wellbeing: [
        'İnsanın kendi burcundaki dolunay ortalığı karıştırabilir. 22 Ocak civarında kendini her zamankinden hassas ya da tam tersine enerji dolu hissedebilirsin. O günlerde parlamak zorunda olmadığın anlar yarat. Aslan da sıcaklığını korumak için dinlenmeye ihtiyaç duyar.',
        '7 Ocak’a kadar Venüs Akrep burcunda, ev evinde. Yılın ilk günleri evini güzelleştirmek ve ay hareketlenmeden önce enerji toplamak için harika.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venüs Yay burcuna geçiyor', text: 'Venüs bir ateş burcunda: Flört, oyun ve romantizm taze bir soluk alıyor.' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'Para konuları sabır istiyor. Emin değilsen büyük harcamaları ertele.' },
        { date: '2027-01-20', title: 'Güneş Kova burcuna geçiyor', text: 'Karşıt burcun aydınlanıyor. Dört hafta boyunca ilişkiler odakta.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Dolunay senin burcunda: Başardıklarını kutlamak ve seni küçülten şeyi bırakmak için bir an.' },
      ],
    },
    virgo: {
      description:
        'Başak burcu Ocak 2027 aylık burç yorumu: Mars 10 Ocak’ta senin burcunda geri harekete başlıyor, yeni ay aşk evinde. Aşk, kariyer ve önemli günler.',
      teaser: 'Mars 10 Ocak’ta senin burcunda geri harekete başlıyor ve kendi temponu yeniden bulmaya davet ediyor.',
      overview: [
        'Mars Kasım sonundan beri senin burcunda ve 10 Ocak’ta 10° Başak’ta durup ardından geri gitmeye başlıyor. Senin için bu ayın en önemli kırılma noktası bu. Şimdiye kadar dışarıya yönelen enerji içe dönüyor. Büyük bir hevesle başladığın projelerin elden geçirilmeye ihtiyaç duyduğunu fark edebilirsin.',
        'Aynı zamanda senin gibi bir toprak burcu olan Oğlak’ta 7 Ocak’ta oluşan yeni ay, neşe, yaratıcılık ve aşk evinde sıcak bir başlangıç sunuyor. Güzel bir tezat: Mars seni yavaşlatırken yeni ay seni sadece mutlu eden bir şeye izin vermeni söylüyor.',
      ],
      love: [
        'Yeni ay gönül evindeyken ocak, sandığından çok daha romantik geçebilir. Yönetici gezegenin Merkür de 13 Ocak’a kadar orada: Sevgi dolu sözler, bir mektup ya da içten bir iltifat çok şey değiştirebilir. 7 Ocak’tan itibaren Venüs Yay burcunda, ev ve aile evinde; evde baş başa geçen akşamlar önem kazanıyor.',
        'Senin burcunda geri giden Mars, sevdiğin insanlara karşı bile seni daha sabırsız yapabilir. Sert tepki verdiğini fark edersen, bu öfkenin gerçekten karşındakine mi yöneldiğini kendine sor.',
      ],
      career: [
        'Merkür 13 Ocak’ta iş evine geçiyor, Güneş de 20 Ocak’ta onu izliyor. Yöntemleri iyileştirebilir, listeleri düzenleyebilir, süreçleri sadeleştirebilirsin: Bu tam senin alanın. Sadece Mars seni zaten yavaşlatırken ayrıntılarda kaybolmamaya dikkat et.',
        'Uranüs bütün ay İkizler burcunda, kariyer evinde geri hareket ediyor. Bir süredir kendini belli eden iş değişikliklerinin biraz daha zamana ihtiyacı var. Para konusunda bu ay deneme yanılma değil, titizlik zamanı.',
        'Satürn ocak boyunca Koç burcunda, ortak para ve yükümlülükler evin olan sekizinci evinde kalıyor. Sözleşmeleri, sigortaları ya da ortak masrafları düzene sokmak istiyorsan önce sakin bir genel bakışla başla. Rakamlar netleşince kararlar sonradan çok daha kolay gelir.',
      ],
      wellbeing: [
        '22 Ocak’taki dolunay geri çekilme ve iç gözlem evin olan on ikinci evine düşüyor. Burcundaki geri Mars ile birlikte bu ay bilinçli molalar planlamak için pek çok sebep var. Kendine ekransız ve yapılacaklar listesiz sakin anlar tanı. Dinlenmek bir lüks değil, planının bir parçası.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Oğlak burcunda yeni ay', text: 'Neşe ve yaratıcılık için yeni bir başlangıç. Sırf keyfi için yeniden ne yapmak isterdin?' },
        { date: '2027-01-10', title: 'Mars senin burcunda geri harekete başlıyor', text: 'Temponu değiştiriyorsun. Hangi işlerin hız değil gözden geçirme istediğini belirle.' },
        { date: '2027-01-13', title: 'Merkür Kova burcuna geçiyor', text: 'Yönetici gezegenin iş evinde: Düzen kurmak artık kolay geliyor.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Sükûnet ve iç gözlem için bir gün. Bıraktığın şey yeni bir alan açar.' },
        { date: '2027-01-25', title: 'Ay senin burcunda', text: 'Senin için önemli olanı daha net görüyorsun. Kişisel bir muhasebe için iyi bir gün.' },
      ],
    },
    libra: {
      description:
        'Terazi burcu Ocak 2027 aylık burç yorumu: yeni ay ev evinde, Satürn ilişkiler evinde, Güneş 20 Ocak’tan sonra aşk evinde. Aşk, kariyer, önemli günler.',
      teaser: 'Ocak evinde başlıyor ve Güneş 20 Ocak’ta gönül evine geçtiğinde çok daha hafif bitiyor.',
      overview: [
        '7 Ocak’taki Oğlak yeni ayı ev, aile ve kökler evine düşüyor. Başlayan yıl için sağlam bir zemin arıyorsun. Belki evini yeniden düzenlemek, eski aile meselelerini netleştirmek ya da sadece kendini güvende hissettiğin yerde daha fazla vakit geçirmek istiyorsun.',
        'Ayın ortasından itibaren her şey hafifliyor. Merkür 13 Ocak’ta, Güneş 20 Ocak’ta senin gibi bir hava burcu olan Kova’ya, yani neşe, aşk ve yaratıcılık evine geçiyor. Ayın ikinci yarısı sana daha fazla oyun, buluşma ve kalbi hafifleten her şey için istek getiriyor.',
      ],
      love: [
        'Satürn bütün ay karşıt burcun Koç’ta duruyor. İlişkide konu bağlılık: Partnerinle birlikte neyi taşımaya hazırsın? Bu ciddi görünebilir ama güven tam da böyle doğar. 20 Ocak’tan itibaren gönül evindeki Güneş yeniden sıcaklık ve kendiliğindenlik getiriyor.',
        'Yönetici gezegenin Venüs 7 Ocak’ta Yay burcuna, iletişim evine geçiyor. Mesajlarla flört, uzun sohbetler ve küçük kaçamaklar bu dönemde güçlü bir yakınlık yaratabilir.',
      ],
      career: [
        '7 Ocak’a kadar Venüs Akrep burcunda, para ve öz değer evinde. Paranın nereye gittiğine ve bunun değerlerinle örtüşüp örtüşmediğine bakmak için iyi bir an. Sonra iletişim öne geçiyor: Yay burcundaki Venüs ile nazik ama ikna edici pazarlık yapmak sana doğal geliyor.',
        '22 Ocak’ta Aslan burcundaki dolunay, Jüpiter’in geri hareket ettiği sosyal çevre ve dostluklar evini aydınlatıyor. Eski bir bağlantı yeniden önem kazanabilir. İlişkilerini karşılığında hemen bir şey beklemeden besle.',
        'İkizler burcundaki geri Uranüs eğitim ve dünya görüşü evinden geçiyor. Uzun zamandır aklını kurcalayan bir planın olgunlaşmak için biraz daha zamana ihtiyacı var.',
      ],
      wellbeing: [
        'Mars 10 Ocak’tan itibaren geri çekilme evin olan on ikinci evinde geri ilerliyor. Belirgin bir sebebi olmayan bir iç huzursuzluk hissedebilirsin. Açık havada hareket, sakin bir akşam ya da güvendiğin biriyle sohbet bunu çözebilir. Her şeyi her zaman dengelemek zorunda değilsin.',
        '20 Ocak’tan itibaren Güneş Kova burcundayken kültüre, müziğe ve güzel şeylere olan istek geri geliyor. Bir konser, müzede geçen bir öğleden sonra ya da yaratıcı bir proje, ayın başında belki de eksik kalan hafifliği tam olarak sana verebilir.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Oğlak burcunda yeni ay', text: 'Yeni ay ev evinde. Bu yıl kendini güvende hissetmek için neye ihtiyacın var?' },
        { date: '2027-01-13', title: 'Merkür Kova burcuna geçiyor', text: 'Yaratıcı fikirler ve oyunbaz sohbetler rüzgârı arkasına alıyor.' },
        { date: '2027-01-20', title: 'Güneş Kova burcuna geçiyor', text: 'Aşkta ve boş zamanında dört haftalık bir hafiflik başlıyor.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Dostluklar ışık altında. Senin için kim var, sen kimin için varsın?' },
        { date: '2027-01-27', title: 'Ay senin burcunda', text: 'Güzellik ve uyum için bir gün. Seni yeniden dengeye getiren şeyi kendine tanı.' },
      ],
    },
    scorpio: {
      description:
        'Akrep burcu Ocak 2027 aylık burç yorumu: Venüs burcundan ayrılıyor, dolunay ve Jüpiter kariyer evinde, 29 Ocak’ta son dördün. Aşk, kariyer ve para.',
      teaser: 'Venüs 7 Ocak’ta burcuna veda ediyor, Aslan burcundaki dolunay ise kariyerini spot ışıklarının altına taşıyor.',
      overview: [
        'Yıla Venüs senin burcundayken başlıyorsun. 7 Ocak’a kadar sıcak bir ışık gibi etki ediyor: Çekici görünüyorsun ve başkaları yakınlığını arıyor. Ardından Yay burcuna, para ve öz değer evine geçiyor. Bakış senin çekiciliğinden bir soruya kayıyor: Ne kadar değerlisin ve senin için neyin değeri var?',
        '22 Ocak’ta dolunay Aslan burcunda, Jüpiter’in Aralık ortasından beri geri hareket ettiği onuncu evinde oluşuyor. Bir proje ya da rol zirveye ulaşabilir ya da dürüst bir değerlendirme isteyebilir. 29 Ocak’ta burcundaki son dördün seni durumu tartmaya davet ediyor.',
      ],
      love: [
        'Ocak’ın ilk günleri senin için özellikle şefkatli. Burcundaki Venüs derinliğini ve yakınlık kurma gücünü artırıyor. Önemli bir şey söylemek istiyorsan bunu 7 Ocak’tan önce yapman daha iyi. Sonra aşk daha pratik bir hâl alıyor: Venüs para evindeyken sevgi davranışlarla, paylaşmakla ve birbirine özen göstermekle kendini belli ediyor.',
        '13 Ocak’tan itibaren Merkür, 20 Ocak’tan itibaren Güneş ev ve aile evine yerleşiyor. Birlikte yaşamak, kökler ya da evle ilgili ortak planlar üzerine konuşmalar ağırlık kazanıyor.',
      ],
      career: [
        '22 Ocak’taki dolunay bu ayın kariyer anı. Son altı ayda kurduğun şey bütün başarıları ve belirsiz yanlarıyla görünür hâle geliyor. Jüpiter geri hareket ettiği için geriye bakmak faydalı: Hangi hedefler hâlâ sana benziyor? Koç burcundaki Satürn ise günlük iş düzenine daha fazla yapı getirmeni istiyor.',
        'İki yönetici gezegeninden biri olan Mars, 10 Ocak’ta sosyal ağlar evinde geri harekete başlıyor. Ekip projeleri tökezleyebilir. Yanlış anlamalar kök salmadan kimin ne yaptığını netleştir. Parada Yay burcundaki Venüs cömert ama iyi düşünülmüş kararlardan yana.',
      ],
      wellbeing: [
        '7 Ocak’taki yeni ay iletişim ve kısa yolculuklar evine düşüyor. Gün akışındaki küçük değişiklikler, yeni bir yürüyüş rotası ya da seni zorlayan bir kitap sana taze enerji verebilir. Ay sonuna doğru duygular yoğunlaşırsa, onları bastırmak yerine sıraya koymak için kendine zaman tanı.',
        'Uranüs İkizler burcunda, sekizinci evinde geri ilerliyor. Güven ve kontrolle ilgili eski sorular sessizce yeniden belirebilir. Onları hemen çözmek zorunda değilsin; dürüstçe fark etmen yeterli.',
      ],
      keyDays: [
        { date: '2027-01-02', title: 'Ay senin burcunda', text: 'Ay ve Venüs ikisi de senin burcunda. Şefkat ve derin sohbetler için güzel bir gün.' },
        { date: '2027-01-07', title: 'Venüs Yay burcuna geçiyor', text: 'Venüs burcundan ayrılıyor. Şimdi konu öz değerin ve senin için gerçekten önemli olan şeyler.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Kariyerin ışık altında: Başarılanı kutla, değişmesi gerekeni adıyla söyle.' },
        { date: '2027-01-29', title: 'Akrep burcunda son dördün', text: 'Ay senin burcunda: Yeni yıla taşımak istemediğin şeyi bırak.' },
      ],
    },
    sagittarius: {
      description:
        'Yay burcu Ocak 2027 aylık burç yorumu: Venüs 7 Ocak’tan itibaren senin burcunda, yeni ay para evinde, Mars işte geri. Aşk, kariyer ve önemli günler.',
      teaser: 'Venüs 7 Ocak’ta senin burcuna geliyor ve birkaç hafta boyunca seni özellikle çekici kılıyor.',
      overview: [
        '7 Ocak’ta Venüs senin burcuna geçiyor ve Şubat başına kadar orada kalıyor. Yılın başı için gerçek bir hediye: Sıcaklık, açıklık ve yaşama sevinci yayıyorsun, başkaları da bunu hissediyor. Aynı akşam yeni ay Oğlak burcunda, para, sahip olduklarının ve öz değer evinde oluşuyor. Böylece ocak, çekiciliğini bir soruyla buluşturuyor: Seni gerçekten ayakta tutan ne?',
        'Yönetici gezegenin Jüpiter bütün ay Aslan burcunda, yolculuk, eğitim ve dünya görüşü evinde geri hareket ediyor. 22 Ocak’taki dolunay da bu eve düşüyor. Uzun zamandır planladığın bir yolculuğu ya da değişmiş bir inancını yeniden düşünüyor olabilirsin.',
      ],
      love: [
        'Venüs senin burcundayken ocak aşk için senin ayın. Bir rol oynamadan ne hissettiğini gösterebilirsin. İlişkide taze bir hava ve mizah getiriyorsun. Bekârsan merakının peşinden git ve alışılmadık olsa bile davetleri kabul et. 7 Ocak’tan önceki günler, Venüs henüz Akrep burcunda, yani on ikinci evindeyken, daha sakin ve içe dönük geçiyor; belki şimdilik kendine sakladığın bir duygu da var.',
        'Uranüs bütün ay karşıt burcun İkizler’de geri hareket ediyor. Son dönemde çok değişen ilişkilerin yeni biçimlerini bulmak için zamana ihtiyacı var. Hâlâ şekillenmekte olan şeye alan bırak.',
      ],
      career: [
        'Mars 10 Ocak’ta kariyer evinde geri harekete başlıyor. Projeler gecikebilir, yukarıdan gelmesi beklenen kararlar sürüncemede kalabilir. İlerlemek isterken bu can sıkıcı olabilir. Bu zamanı yarım kalanları düzgünce tamamlamak ve konumunu güçlendirmek için kullan.',
        'Oğlak burcundaki yeni ay seni yıl için mali düzenini kurmaya davet ediyor. 13 Ocak’tan itibaren Merkür iletişim evinde ve pazarlıklar ya da talepler daha akıcı ilerliyor. Yine de evet demeden önce rakamları dikkatle kontrol et.',
        '20 Ocak’tan itibaren Güneş de Kova burcunda, iletişim evinde. Kısa yollar, telefon görüşmeleri ve plansız buluşmalar uzun toplantılardan daha verimli. Fikirlerini gündelik koşturmacada kaybolmadan önce bir yere not et.',
      ],
      wellbeing: [
        'Satürn bütün ay Koç burcunda, neşe ve yaratıcılık evinde duruyor. Eğlence şu sıralar biraz görev gibi gelebilir. Kendine performans baskısı olmadan hobiler tanı. Sevdiğin bir spor ve açık havada geçen zaman iç ateşini canlı tutmana yardım eder. 31 Ocak’ta Ay yeniden senin burcuna dönüyor: Ay için güzel bir kapanış.',
      ],
      keyDays: [
        { date: '2027-01-04', title: 'Ay senin burcunda', text: 'Plan yapmak ve başlayan yılın tadını çıkarmak için güzel bir gün.' },
        { date: '2027-01-07', title: 'Venüs Yay burcuna geçiyor', text: 'Venüs senin burcunda: Çekiciliğin birkaç hafta boyunca rüzgârı arkasına alıyor.' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'İşte artık ileri atılmaktan çok cilalamak zamanı.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Uzaklara gitme isteği ve yeni fikirler: Bu yıl neyi öğrenmek ya da keşfetmek isterdin?' },
      ],
    },
    capricorn: {
      description:
        'Oğlak burcu Ocak 2027 aylık burç yorumu: 7 Ocak’ta senin burcunda yeni ay, Merkür ve Güneş para evinde. Aşk, kariyer, para ve ayın önemli günleri.',
      teaser: '7 Ocak’taki yeni ay senin burcunda oluşuyor: Kişisel yılbaşın bu.',
      overview: [
        'Senin için yıl iki kez başlıyor: Takvimle ve 7 Ocak’ta senin burcunda oluşan yeni ayla. Güneş 20 Ocak’a, Merkür 13 Ocak’a kadar senin burcunda. Bu senin kişisel yılbaşın. Bu yıla hangi niyeti taşımak istiyorsun ve ona sadık kaldığını neyden anlayacaksın?',
        'Ardından ağırlık merkezi para ve öz değer evine kayıyor. Merkür 13 Ocak’ta, Güneş 20 Ocak’ta Kova burcuna geçiyor. Ayın ikinci yarısı mali düzenini toparlamak, fiyatlarını gözden geçirmek ya da emeğinin ne kadar değerli olduğunun farkına varmak için uygun.',
      ],
      love: [
        '7 Ocak’a kadar Venüs Akrep burcunda, dostluklar evinde. Bir arkadaşlık daha yakın bir hâl alabilir ya da çevrenin senin için ne kadar önemli olduğunu fark edebilirsin. Sonra Venüs Yay burcuna, on ikinci evine geçiyor: Aşk daha sessiz, daha içten, belki biraz da gizli bir hâl alıyor. Her şeyin hemen herkesin önüne çıkması gerekmiyor.',
        '22 Ocak’taki dolunay güven ve derin bağlar evine düşüyor. Normalde kontrol altında tutmayı tercih ettiğin duygular hakkında konuşmak seni özgürleştirebilir.',
      ],
      career: [
        'Yeni ay senin burcundayken yılına şekil verecek güçlü bir enerjin var. Başkalarının beklentilerine değil, sana uyan hedeflere odaklan. Mars 10 Ocak’ta eğitim ve yolculuk evinde geri harekete başlıyor. Kurslar, eğitim planları ya da iş seyahatleri ertelenebilir. Onlara zaman ve para yatırmadan önce gerçekten işine yarayıp yaramadıklarını kendine sor.',
        'Parada ayın ikinci yarısı güçlü. 13 Ocak’tan itibaren Merkür Kova burcundayken ücret ya da maaş konusunda verimli görüşmeler yapabilirsin; yeter ki rakamlarını iyi bil. 22 Ocak’taki dolunay ise ortak paranın nerede net anlaşmalara ihtiyaç duyduğunu gösteriyor.',
      ],
      wellbeing: [
        'Yönetici gezegenin Satürn bütün ay Koç burcunda, ev ve aile evinde. Belki orada pek çok sorumluluk taşıyorsun. Sığınağının gerçekten bir sığınak olarak kalmasına dikkat et. Sabit bir mesai bitişi ve görevsiz geçen zaman gücünü dengeli kullanmana yardım eder.',
        'İkizler burcunda geri giden Uranüs günlük rutinler evine dokunuyor. Geçen yıl değiştirdiğin alışkanlıkları şimdi sakin kafayla gözden geçirebilirsin: Hangisi işe yaradı, hangisi sadece bir denemeydi?',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Oğlak burcunda yeni ay', text: 'Yeni ay senin burcunda: Yılın niyetini kendi kelimelerinle yaz.' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'Eğitim ve seyahat planları gözden geçirme istiyor. Rezervasyondan önce kontrol et.' },
        { date: '2027-01-13', title: 'Merkür Kova burcuna geçiyor', text: 'Para konuları öne çıkıyor. Rakamlar üzerine net bir konuşma için iyi bir zaman.' },
        { date: '2027-01-20', title: 'Güneş Kova burcuna geçiyor', text: 'Güneş burcundan ayrılıyor. Artık konu, kendine ne inşa etmek istediğin.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Derin duygular ve güven ışık altında. Normalde sıkı sıkıya sakladığın şeye izin ver.' },
      ],
    },
    aquarius: {
      description:
        'Kova burcu Ocak 2027 aylık burç yorumu: Merkür 13, Güneş 20 Ocak’tan itibaren senin burcunda, dolunay ilişkiler evinde. Aşk, kariyer ve önemli günler.',
      teaser: 'Merkür 13 Ocak’ta, Güneş 20 Ocak’ta senin burcuna geliyor: Senin sezonun başlıyor.',
      overview: [
        'Ocak senin için iki yarıdan oluşuyor. Ayın ortasına kadar Güneş ve Merkür Oğlak burcunda, geri çekilme ve iç gözlem evinde; 7 Ocak’taki yeni ay da oraya düşüyor. Bu, güç toplamak, eskiye veda etmek ve içsel olarak yeni yıla ayak uydurmak için sessiz bir dönem.',
        'Sonra hava tersine dönüyor. Merkür 13 Ocak’ta senin burcuna geçiyor, Güneş de 20 Ocak’ta onu izliyor. Fikirlerin sesini yükseltiyor, duruşun netleşiyor. Plüton zaten senin burcunda ve bu süreci derinleştiriyor: Mesele yalnızca kendini göstermek değil, aynı zamanda dönüşmek.',
      ],
      love: [
        'Venüs 7 Ocak’ta Yay burcuna, dostluklar ve sosyal ağlar evine geçiyor. Yeni tanışıklıklar kolayca kuruluyor ve bir grup içindeki karşılaşma daha kişisel bir şeye dönüşebilir. 22 Ocak’taki dolunay karşıt burcun Aslan’da, Jüpiter’in geri hareket ettiği yerde oluşuyor. İlişkilerin ışık altında: Ne veriyorsun, ne alıyorsun ve bu ikiniz için de adil mi?',
        'Bir ilişkideysen eski bir konu yeniden gündeme gelebilir. Bu kez onu farklı bir şekilde çözmek için bir fırsat.',
      ],
      career: [
        '7 Ocak’a kadar Venüs Akrep burcunda, kariyer evinde. Yılın ilk günlerinde çekicilik ve diplomasi sana yardım ediyor. 13 Ocak’tan itibaren Merkür senin burcunda: Fikirlerini sunabilir, projeler önerebilir ve önemsediğin konular için mücadele edebilirsin.',
        'Mars 10 Ocak’ta ortak para ve yükümlülükler evin olan sekizinci evinde geri harekete başlıyor. Sözleşmeler, krediler ya da paylaşılan masraflar özel bir dikkat istiyor. Zaman baskısı altında imza atmak yerine ayrıntıları sakince incele.',
        'Satürn bütün ay Koç burcunda, iletişim ve öğrenme evinde duruyor. Söylediklerinin ağırlığı var. Özellikle e-postalarda ve mesajlarda kelimelerini özenle seç; uzun zamandır derinleştirmek istediğin bir beceriye de zaman ayır.',
      ],
      wellbeing: [
        'On ikinci evindeki yeni ay seni yıla yavaş başlamaya davet ediyor. Uyku, sessizlik ve kendine ayırdığın zaman ayın ilk yarısında bir zayıflık değil, bir hazırlık. 20 Ocak’tan itibaren enerjin geri geliyor. Onu seni gerçekten heyecanlandıran bir şey için kullan.',
        'Modern yönetici gezegenin Uranüs İkizler burcunda, neşe ve yaratıcılık evinde geri ilerliyor. Rafa kaldırdığın projeler, onları baskı olmadan yeniden ele alırsan tekrar ilgini çekebilir.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Oğlak burcunda yeni ay', text: 'Sessiz bir başlangıç: Sezonun başlamadan önce neyi geride bırakmak istiyorsun?' },
        { date: '2027-01-09', title: 'Ay senin burcunda', text: 'Kendi fikirlerin için bir gün. Aklına geleni not et.' },
        { date: '2027-01-13', title: 'Merkür Kova burcuna geçiyor', text: 'Merkür senin burcunda: Düşüncelerin berraklaşıyor, sözlerin tam yerine oturuyor.' },
        { date: '2027-01-20', title: 'Güneş Kova burcuna geçiyor', text: 'Senin sezonun başlıyor. Olduğun gibi görünme zamanı.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Karşıt burcun aydınlanıyor. İlişkiler dürüst cevaplar istiyor.' },
      ],
    },
    pisces: {
      description:
        'Balık burcu Ocak 2027 aylık burç yorumu: Venüs 7 Ocak’tan itibaren kariyer evinde, Mars karşıt burcunda geri. Aşk, kariyer, iç dünya ve önemli günler.',
      teaser: 'Venüs 7 Ocak’tan itibaren işine çekicilik katarken karşıt burcundaki Mars ilişkilerini sınıyor.',
      overview: [
        '7 Ocak’taki yeni ay dostluklar, topluluk ve gelecek planları evine düşüyor. Bu yıl hangi insanlarla çevrili olmak istiyorsun? Hangi grup sana uyuyor? Oğlak burcundaki yeni ay bunun için sana gerçekçi ama sevecen bir bakış sunuyor.',
        'Aynı gün Venüs Yay burcuna, kariyer evine geçiyor ve Şubat başına kadar orada kalıyor. 20 Ocak’tan itibaren Güneş Kova burcunda, on ikinci evinde: Kendi sezonun başlamadan hemen önce ay daha sakin ve düşünceli bir hâl alıyor.',
      ],
      love: [
        'Mars 10 Ocak’ta karşıt burcun Başak’ta geri harekete başlıyor. İlişkilerde bu sürtüşme getirebilir; belki eski çatışmalar geri dönüyor. Kabuğuna çekilmek yerine neye ihtiyacın olduğunu sakince söyleyebilirsin. Geri Mars, ilişki hakkında bir hüküm değil; tekrar eden kalıpları fark etmek için bir fırsat.',
        '7 Ocak’a kadar Venüs senin gibi bir su burcu olan Akrep’te, uzak ufuklar evinde. Yılın ilk günleri romantik ve derin geçebilir; belki sana dünyaya başka bir gözle bakmayı öğreten biriyle.',
        '13 Ocak’tan itibaren Merkür on ikinci evinde. Bazı duygular söylemekten çok yazmakla daha kolay ifade ediliyor. Bir mektup ya da uzun bir mesaj, kalbinde ne olduğunu gösterebilir.',
      ],
      career: [
        '7 Ocak’tan itibaren Venüs kariyer evindeyken iş yerinde sempatik ve ikna edici görünüyorsun. İş arkadaşlarınla, müşterilerle ya da yöneticilerle ilişkilerini güçlendirmek için iyi bir ay. 22 Ocak’taki dolunay, Jüpiter’in geri hareket ettiği günlük iş evine düşüyor. Bazı çalışma biçimlerinin olması gerekenden fazla enerjini aldığını fark edebilirsin.',
        'Parada Satürn ve Neptün bütün ay Koç burcunda, sahip olduklarının ve gelirinin evinde. Bu netlik ve düzen istiyor. Hayallerini gerçek sanmak sana, hesaplarına dürüstçe bakmaktan daha az yardım eder.',
      ],
      wellbeing: [
        '13 Ocak’tan itibaren Merkür, 20 Ocak’tan itibaren Güneş on ikinci evini harekete geçiriyor. Her zamankinden fazla dinlenmeye ihtiyacın var ve bu tamamen normal. Müzik, su, yaratıcı saatler ya da sadece yükümlülüksüz zaman, sezonuna hazırlanmana yardım eder. Bir su burcu olarak başkalarının ruh hâlini çoğu zaman güçlü bir şekilde hissedersin; bu ay etrafında olup biten her şeyden kendini sorumlu tutmamaya dikkat et.',
        'Uranüs İkizler burcunda, ev ve aile evinde geri ilerliyor. Evle ilgili değişiklikler aklını meşgul ediyorsa, kararları başka planlara bağlamadan önce olgunlaşmalarına izin ver.',
      ],
      keyDays: [
        { date: '2027-01-07', title: 'Venüs Yay burcuna geçiyor', text: 'Venüs kariyer evinde: Nezaket kapıları açıyor.' },
        { date: '2027-01-10', title: 'Mars geri harekete başlıyor', text: 'Mars karşıt burcunda: Eski ilişki meseleleri görülmek istiyor.' },
        { date: '2027-01-12', title: 'Ay senin burcunda', text: 'Sezgilerine güvenebileceğin bir gün.' },
        { date: '2027-01-20', title: 'Güneş Kova burcuna geçiyor', text: 'Dört haftalık bir iç dönem başlıyor. Sezonun gelmeden önce kendine sessizlik tanı.' },
        { date: '2027-01-22', title: 'Aslan burcunda dolunay', text: 'Günlük iş düzenin ışık altında. Neyi sadeleştirebilirsin?' },
      ],
    },
  },
}
