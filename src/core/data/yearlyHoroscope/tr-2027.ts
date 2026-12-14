/**
 * Yıllık burç yorumları 2027, Turkish. Written natively for readers in Turkey (informal "sen"
 * throughout, never "siz") from the same computed sky and the same per-sign interpretation as the
 * German edition (de-2027.ts), not translated word for word. Every dated statement below follows
 * from the computed sky of 2027 (src/features/astro/yearly/transits.ts, Zurich time; every event
 * falls on the same calendar day in Turkey) and is checked in src/features/astro/yearly/content.test.ts:
 *   Jupiter in Leo until 26 July, then in Virgo; retrograde until 13 April
 *   Saturn in Aries all year; retrograde 9 August – 24 December
 *   Mercury retrograde 9 February – 3 March (Pisces → Aquarius), 10 June – 4 July
 *     (Cancer → Gemini), 7 – 28 October (Scorpio → Libra); Venus never retrograde in 2027
 *   Mars retrograde 10 January – 1 April (Virgo → Leo); in Leo 21 February – 14 May
 *   Eclipses: 6 February annular (Aquarius), 21 February penumbral (Virgo),
 *     18 July penumbral (Capricorn), 2 August total (Leo), 17 August penumbral (Aquarius)
 * "Evler" are whole-sign solar houses counted from the sun sign, as in German. Sign names take the
 * "X burcu / burcunda" construction; suffixes on names and months use the typographic apostrophe ’.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "-ebilir", "davet ediyor", never "kesinlikle olacak".
 */
import type { YearlyTexts } from '../yearlyHoroscopeContent'

export const TR_2027: YearlyTexts = {
  year: 2027,
  published: new Date('2026-12-14T00:00:00Z'),
  modified: new Date('2026-12-14T00:00:00Z'),
  hubIntro:
    '2027 senin burcuna nasıl hissettirebilir? Burada 12 burcun hepsi için 2027 burç yorumlarını bulursun: aşk, kariyer ve para, yılın ilk ve ikinci yarısı, bir de yılın önemli dönemleri. Tarihler astronomik olarak hesaplanmıştır; yorum ise bir kehanet değil, düşünmen için bir davettir.',
  hubOverview: [
    '2027 gökyüzünü üç ana çizgi belirliyor. Genişlemenin gezegeni Jüpiter 26 Temmuz’a kadar Aslan burcunda ilerliyor, ardından Başak burcuna geçiyor: Yılın ilk yarısı kendini göstermeye, ikinci yarısı ise işleri özenle tamamlamaya davet ediyor. Satürn bütün yıl Koç burcunda kalıyor ve her burca kendi diliyle aynı soruyu soruyor: Hangi sorumluluğu gerçekten üstlenmek istiyorsun?',
    'Tutulmalar 2027’de ağırlıklı olarak Aslan–Kova eksenine düşüyor; doruk noktaları 6 Şubat’taki halka Güneş tutulması ile 2 Ağustos’taki tam Güneş tutulması. Aslan ve Kova burçları için bu, yerini yeniden belirleme yılı; Boğa ve Akrep burçları içinse kariyer ile yuva arasındaki dengeye dokunuyor.',
    'Merkür yıl içinde üç kez geri hareket ediyor, Mars ise yılın başında 1 Nisan’a kadar geri. Buna karşılık Venüs 2027’de hiç geri harekete geçmiyor: Duygular ve ilişkiler bu yıl o bilinen “geri vites” dönemlerinden birini yaşamıyor. Bu çizgilerden hangisinin sana ne kadar dokunduğu, haritanda hangi eve düştüklerine bağlı. Her burcun sayfası bunu ayrı ayrı gösteriyor.',
  ],
  signs: {
    aries: {
      description:
        'Koç burcu 2027 yorumu: Satürn bütün yıl senin burcunda. Aşk, kariyer ve para, yılın iki yarısı ve önemli tarihler, astronomik olarak hesaplanmış.',
      summary: [
        '2027’de Satürn bütün yıl senin burcunda duruyor: Kendi temelini taş taş ördüğün bir döneme giriyorsun.',
        'Temmuz sonuna kadar Aslan burcundaki Jüpiter aşka, oyuna ve yaratıcı projelere hafiflik katıyor.',
        'Sonrasında hava daha pratik bir hâl alıyor: 26 Temmuz’dan itibaren gündelik işlerin ve seni ayakta tutan alışkanlıklar öne çıkıyor.',
      ],
      love: [
        'Aşk açısından yılın ilk yarısı daha kolay. Jüpiter 26 Temmuz’a kadar 5. evinde, yani aşk, flört ve keyif alanında ilerliyor. 13 Nisan’da yeniden ileri harekete geçtiğinde sevgini açıkça göstermek çoğu zaman daha kolay gelebilir. En güzel dönem 20 Nisan–14 Mayıs arası: Venüs senin burcundan geçerken olduğun gibi görünmeye cesaret edebilirsin, olman gerektiğini sandığın gibi değil.',
        'Burcundaki Satürn ilişkilerde seni daha ciddi kılıyor. Yarım yamalak şeylerin artık sana yetmediğini, nerede durduğunu bilmek istediğini fark edebilirsin. Partnerinle kimin neyi taşıyabileceğini açıkça konuştuğunda bu ciddi tavır bağı derinleştirebilir. Merkür 7–28 Ekim arasında geri hareketle 7. evine, yani ilişkiler alanına dönüyor. Yanlış anlaşılmalar o haftalarda her zamankinden kolay yaşanabilir; kırılmadan önce bir kez daha sormak işini kolaylaştırır.',
      ],
      career: [
        'İş hayatında 2027 kestirme yolların yılı değil. Satürn adım adım kurduğun şeyi ödüllendiriyor ve nerede gereğinden fazla yük aldığını da gösteriyor. Yılın başında yönetici gezegenin Mars 10 Ocak–1 Nisan arasında geri hareket ediyor. Projeler daha kolay tıkanabilir, sabırsızlık her zamankinden fazla enerji yiyebilir. Bu haftaları yeni işler başlatmak yerine yarım kalanları bitirmek için kullan.',
        '26 Temmuz’dan itibaren Jüpiter 6. evinde, yani iş ve gündelik düzen alanında. Bu, daha iyi işleyen süreçlere, yeni görevlere ya da kendini daha çok katabileceğin bir ortama işaret edebilir. 18 Temmuz’daki yarı gölge Ay tutulması 10. evine, kariyer ve itibar alanına düşüyor: Gerçekte nereye gitmek istediğinin dürüst bir muhasebesini yapmak için iyi bir an. Parada Satürn riskten çok netlik istiyor; bu yıl açık bir bütçe sana hızlı bir kazançtan daha fazla özgürlük tanıyabilir.',
      ],
      firstHalf: [
        'Yıl frene basarak başlıyor. Mars geri gidiyor, Merkür de 9 Şubat–3 Mart arasında 12. evinde, yani geri çekilme ve iç dünya alanında geri ilerliyor. Bu dönemde kendine alıştığından daha fazla dinlenme payı bırak. Nisan’da düğüm çözülüyor: Mars 1 Nisan’da, Jüpiter 13 Nisan’da yeniden ileri gidiyor, 20 Nisan’dan itibaren de Venüs senin burcunda. İlkbahar, yılın kendini en güçlü hissedebileceğin dönemi.',
        '10 Haziran–4 Temmuz arasında geri hareket eden Merkür aile ve ev konularına yöneliyor. Akrabalarla yarım kalmış eski konuşmalar yeniden açılabilir. Cevap vermeden önce dinlersen bu, bazı şeyleri netleştirmek için bir fırsata dönüşebilir.',
      ],
      secondHalf: [
        'Jüpiter’in 26 Temmuz’da Başak burcuna geçmesiyle odağın keyiften işe kayıyor. 9 Ağustos’tan itibaren de burcundaki Satürn geri harekete başlıyor ve 24 Aralık’a kadar böyle kalıyor. Bu aylarda ilkbaharda üstlendiğin yükümlülüklerin hâlâ sana uyup uymadığını tartabilirsin.',
        'Ekim’de geri giden Merkür ilişkileri ve verilen sözleri mercek altına alıyor. Yıl sonunda Satürn yeniden düz harekete geçtiğinde, 2028’de neyin arkasında durmak istediğini çoğu zaman daha net bilirsin.',
      ],
    },
    taurus: {
      description:
        'Boğa burcu 2027 yorumu: Tutulmalar kariyeri ve evi hareketlendiriyor, Venüs Mayıs’ta burcuna geliyor. Aşk, kariyer, para ve önemli tarihler.',
      summary: [
        '2027’de tutulmalar senin için yuva ile kariyer arasındaki ekseni hareketlendiriyor: Nerede kök salmak, neyle görülmek istiyorsun?',
        'Temmuz sonuna kadar Jüpiter dikkatini aileye, oturduğun eve ve iç güvenine çekiyor.',
        '26 Temmuz’dan sonra yıl hafifliyor ve daha oyunbaz bir tona bürünüyor, çünkü Jüpiter aşk ve keyif evine geçiyor.',
      ],
      love: [
        'Aşk yılının iki yüzü var. İlk yarıda mesele romantizmden çok güven ve sığınak: Jüpiter 4. evinde, yani ev ve aile alanında duruyor; pek çok Boğa için bu dönem ortak bir yuvaya ya da aileye emek vermek anlamına gelebilir. Yönetici gezegenin Venüs 14 Mayıs–8 Haziran arasında senin burcunda. En çok sıcaklık yaydığın, insanlara daha rahat yaklaştığın haftalar bunlar.',
        '26 Temmuz’dan itibaren Jüpiter 5. evinde, yani aşk, flört ve keyif alanında. Bu, bekârlar için de çiftler için de daha fazla oyuna, flörte ve paylaşılan neşeye kapı aralıyor. Merkür 7 ile 28 Ekim arasındaki geri hareketine ilişkiler evinde başlıyor. Eski tartışma konuları yeniden su yüzüne çıkarsa, onları ilk seferkinden daha sakin konuşmak için bir fırsat olarak görebilirsin.',
      ],
      career: [
        'Kariyerde iki tutulma vurgu yapıyor: 6 Şubat’taki halka Güneş tutulması ve 17 Ağustos’taki yarı gölge Ay tutulması; ikisi de 10. evinde, yani kariyer ve itibar alanında. Böyle anlar, yürüdüğün yolun hâlâ senin yolun olup olmadığını sorgulamaya uygun. Merkür 9 Şubat ile 3 Mart arasında geri hareketle tam bu alana dönüyor. Şubat’ta doğan planlar, Mart’ta yapılacak ikinci bir okumadan kazançlı çıkar.',
        'Parada Uranüs hâlâ 2. evinde ve gelirlerini hareket hâlinde tutuyor. Merkür 10 Haziran–4 Temmuz arasında geri hareketle bu alana geri dönüyor. O haftalarda imza atmadan önce sözleşmelere, aboneliklere ve harcamalara daha dikkatli bak. Satürn 12. evinde: 2027’de emek verdiğin pek çok şey perde arkasında kalabilir. Yine de hiçbiri boşa gitmiyor.',
      ],
      firstHalf: [
        'Yılın ilk ayları yuva ve kökler etrafında dönüyor. Mars 10 Ocak–1 Nisan arasında geri hareket ediyor ve 21 Şubat’tan itibaren 4. evinde duruyor. Ailedeki gerginlikler ya da taşınma, tadilat gibi planlar uzayabilir. Burada baskı yapmaktansa sabırlı olmak daha çok karşılığını verir.',
        '6 Şubat’taki tutulma kariyeri de oyuna dahil ediyor. Mayıs ortasında Venüs burcuna girdiğinde yeniden kendin gibi hissetmeye başlayabilirsin.',
      ],
      secondHalf: [
        '2 Ağustos’taki tam Güneş tutulması ev ve aile alanına düşüyor, üstelik Jüpiter’in Başak burcuna geçişinden yalnızca bir hafta sonra. Özel hayatında bilinçli bir yeni sayfa açmak için uygun bir zaman olabilir. İki hafta sonra, 17 Ağustos’ta Ay tutulması bunun mesleki hedeflerinle nasıl örtüştüğünü gösteriyor.',
        'Satürn 9 Ağustos’tan 24 Aralık’a kadar geri çekilme evinde geri ilerliyor. Molalarını bilerek planla. Sonbahar, Satürn önümüzdeki yıllarda senin burcuna ulaşmadan önce eskiyi kapatmak için elverişli.',
      ],
    },
    gemini: {
      description:
        'İkizler burcu 2027 yorumu: Uranüs burcunda, Jüpiter önce iletişim evinde, sonra ev ve ailede. Aşk, kariyer, para ve önemli tarihler.',
      summary: [
        '2027’de Uranüs senin burcunda kalmayı sürdürüyor ve özgürlük, değişim ihtiyacını uyanık tutuyor.',
        '26 Temmuz’a kadar Jüpiter öğrenmek, yazmak ve fikir alışverişiyle ilgili her şeyde arkanda duruyor.',
        'Yılın ikinci yarısında yuvan merkeze yerleşiyor; aile ve kökler sorusu ağırlık kazanıyor.',
      ],
      love: [
        'Venüs 8 Haziran–3 Temmuz arasında burcunu ziyaret ediyor ve bu haftalar, yönetici gezegenin olan Merkür’ün geri hareketine denk geliyor; Merkür 4 Temmuz’da İkizler burcunda yeniden düz harekete geçiyor. Bu tablo hızlı bir flörtten çok, zaten tanıdığın insanlarla yeniden buluşmayı destekliyor. Uzun zamandır eksik kalan bir konuşma şimdi yerini bulabilir.',
        'Satürn 2027’de 11. evinde, arkadaşlıklar alanında duruyor. Bir dostluk yavaş yavaş daha fazlasına dönüşebilir; süren ilişkiler de ortak bir arkadaş çevresi ya da ortak bir hedef beslendiğinde güçlenir. Burcundaki Uranüs seni daha bağımsız kılıyor. Sessizce uzaklaşmak yerine ne kadar alana ihtiyaç duyduğunu açıkça söyle. Merkür 7–28 Ekim arasında geri hareketle 5. evine, aşk alanına dönüyor: Barışmalar için iyi, aceleci kararlar için pek değil.',
      ],
      career: [
        'Jüpiter 26 Temmuz’a kadar 3. evinde, yani iletişim alanında ilerliyor. Kurslar, yazılar, sunumlar ve tanışıklıklar bu dönemde özellikle verimli olabilir. Ağlar evindeki Satürn, uzun vadede hangi bağlantılara yaslanabileceğini gösteriyor. Merkür 9 Şubat ile 3 Mart arasında kariyer ve eğitim alanlarında geri gidiyor. Sınavlara, başvurulara ve sözleşmelere zaman ayır, küçük puntolu satırları iki kez oku.',
        'Parada Merkür’ün geri hareketi 10 Haziran’da 2. evinde başlıyor. Haziran’da bir anlık kararla yaptığın harcamalar Temmuz’da farklı görünebilir. 26 Temmuz’dan itibaren Jüpiter ev alanında devreye giriyor. Bazı İkizler için bu, evden çalışmada ya da bir aile projesinde yeni olanaklar bulmak demek olabilir.',
      ],
      firstHalf: [
        'Mars 10 Ocak–1 Nisan arasında geri hareket ediyor ve 21 Şubat’a kadar 4. evinde, ev ve aile alanında kalıyor. Yılın başında orada biraz sarsıntı hissedilebilir. 21 Şubat’taki yarı gölge Ay tutulması da aynı alana düşüyor ve özel hayatında neyin özene ihtiyaç duyduğunu gösteriyor.',
        'Ardından ilkbahar sohbetlere, yakın yolculuklara ve öğrenmeye açılıyor. Haziran’da Venüs ile geri giden Merkür senin burcunda buluşuyor. Kendini yeniden toparlamak için iyi bir zaman.',
      ],
      secondHalf: [
        '26 Temmuz’dan itibaren Jüpiter Başak burcunda, burcunla kare açı yapıyor. Ev, aile ya da bir taşınma planladığından fazla yer kaplayabilir; bunlara o alanı tanımak da değerli olabilir. Evdeki düzeni değiştirmek, kendi köşeni yeniden kurmak ya da ailenle daha çok vakit geçirmek bu dönemin en verimli işleri arasında yer alabilir.',
        'Ekim’de Merkür yeniden geri harekete geçiyor, bu kez iş ve aşk alanların arasında. Satürn 9 Ağustos ile 24 Aralık arasında arkadaşlık evinde geri ilerliyor. Yıl sonuna doğru hangi bağların kalıcı olduğunu daha net görebilirsin.',
      ],
    },
    cancer: {
      description:
        'Yengeç burcu 2027 yorumu: Satürn kariyerde seni sınıyor, Jüpiter Temmuz’a kadar maddi tarafını destekliyor. Aşk, iş, yılın iki yarısı ve tarihler.',
      summary: [
        '2027’de Satürn seni kariyerde sınıyor: Bütün yıl burcunla kare açıda, hedefler ve sorumluluk alanında duruyor.',
        'Jüpiter 26 Temmuz’a kadar maddi durumunu ve kendi değerine dair hissini güçlendiriyor.',
        'Temmuz kişisel bir dönüm noktasına dönüşüyor: Venüs burcunda, ilişkiler evinde de bir Ay tutulması var.',
      ],
      love: [
        'İlişkilerin için yılın en önemli ayı Temmuz. 3–27 Temmuz arasında Venüs senin burcunda ve 18 Temmuz’da karşıt burcun Oğlak’ta bir yarı gölge Ay tutulması oluşuyor. Ne kadar yakınlık istiyorsun, karşılığında ne kadarını veriyorsun? Bu soru o günlerde belirginleşebilir. Çiftler rolleri netleştirebilir, bekârlar ise kendilerine gerçekten iyi gelen partner türünü fark edebilir.',
        'Ondan önce Merkür 10 Haziran–4 Temmuz arasında geri hareket ediyor ve bu hareket senin burcunda başlıyor. Doğum günün civarında yanlış anlaşılmalar ve geciken mesajlar daha olası. Bunları kişisel algılama. Satürn 2027’de sana pek boş zaman bırakmıyor; aşk sabit randevular istiyor, yoksa arada kaynayabilir. 7 ile 28 Ekim arasında Merkür eski duyguları ya da geçmişteki bir aşkı yeniden gündeme getirebilir.',
      ],
      career: [
        'Satürn bütün yıl 10. evinde, yani kariyer ve sorumluluk alanında. Daha fazla sorumluluk mümkün, ama çoğu zaman daha fazla emek ve daha net beklentilerle birlikte geliyor. Mesele hızlı yükselmekten çok, kalıcı bir itibar inşa etmek. 9 Ağustos’ta Satürn geri harekete başlıyor; 24 Aralık’a kadar hangi rolü gerçekten üstlenmek istediğini tartabilirsin.',
        'Parada yılın ilk yarısında rüzgâr arkanda: Jüpiter 26 Temmuz’a kadar 2. evinde. Mars da 21 Şubat–14 Mayıs arasında orada ve 1 Nisan’a kadar geri. Anlık alışverişlere ve canın sıkkınken yapılan harcamalara dikkat. 2 Ağustos’taki tam Güneş tutulması da para evine düşüyor: Sana gerçekten güven vereni, yalnızca öyle görünenden ayırmak için iyi bir an.',
      ],
      firstHalf: [
        'İlk aylar gelir, sahip olduklarının ve öz değerin etrafında dönüyor. Jüpiter 13 Nisan’a kadar geri hareket ediyor. Hazırladığın şeyler genellikle Nisan ortasından sonra daha kolay yola çıkıyor. Merkür 9 Şubat–3 Mart arasında eğitim ve ortak para alanlarında geri gidiyor. Bu dönemde başkalarıyla paylaştığın parayla ilgili açık soruları netleştir.',
        'Haziran’da Merkür geri hareketine senin burcunda başlıyor. O haftalarda kendine bilerek, isteyerek zaman ayır.',
      ],
      secondHalf: [
        'Temmuz pek çok şeyi bir araya topluyor: burcunda Venüs, 18 Temmuz’daki Ay tutulması ve Jüpiter’in 26 Temmuz’da Başak’a geçişi. Ardından Jüpiter 3. evinde duruyor ve öğrenmeyi, yazmayı, kardeşlerle ya da komşularla sohbetleri destekliyor.',
        'Sonbaharda Satürn kariyer alanında geri ilerliyor, Ekim’de ise Merkür aşk ve ev alanları arasında geri hareket ediyor. Yıl sonunda sakin bir geriye bakış iyi gelir: 2027’de mesleki olarak neler inşa ettin?',
      ],
    },
    leo: {
      description:
        'Aslan burcu 2027 yorumu: Jüpiter Temmuz’a kadar burcunda, 2 Ağustos’ta Aslan’da tam Güneş tutulması. Aşk, kariyer, para ve önemli tarihler.',
      summary: [
        '2027 senin için özellikle hareketli bir yıl: Jüpiter 26 Temmuz’a kadar burcunda, 2 Ağustos’ta da Aslan burcunda tam bir Güneş tutulması oluşuyor.',
        'Kim olmak istediğin ve bu yolda kiminle yürüdüğün öne çıkıyor, çünkü tutulmalar ilişkiler evine de dokunuyor.',
        'Temmuz sonunda Jüpiter 2. evine geçtiğinde para konusu ön plana taşınıyor.',
      ],
      love: [
        'İlişkilerin 2027’de tutulmaların ışığında. 6 Şubat’taki halka Güneş tutulması ve 17 Ağustos’taki yarı gölge Ay tutulması karşıt burcun Kova’ya düşüyor. Yeni bir başlangıç yapsan da, bağlansan da ya da bir ilişkiyi yeniden düzenlesen de, bu yıl bir partnerden neye ihtiyaç duyduğunu her zamankinden net hissedebilirsin. Merkür 9 Şubat–3 Mart arasında geri hareketle 7. evine, ilişkiler alanına dönüyor. Şubat’ta yapılan netleştirici bir konuşmanın etkisi orada uzun süre hissedilebilir.',
        '27 Temmuz–20 Ağustos arasında Venüs senin burcunda; tam Güneş tutulması da bu haftaların ortasına denk geliyor. O haftalarda çekici ve açık görünebilirsin. Önemli olan, yalnızca seni güçlü gösteren yanlarını değil, seni kırılgan kılan yanlarını da gösterebilmen. Aşkta alkıştan çok gerçek bir karşılık aradığını fark edebilirsin.',
      ],
      career: [
        '26 Temmuz’a kadar burcunda duran Jüpiter, seni görünür kılan her şeye destek veriyor: yeni bir rol, kendi projen, bir sahne. 13 Nisan’a kadar hâlâ geri hareket ediyor; ilk çeyrekte hazırladıkların ilkbahardan itibaren büyüyebilir. Mars da 21 Şubat–14 Mayıs arasında Aslan burcunda, 1 Nisan’a kadar da geri. Bu, el freni çekiliyken gaza basmak gibi gelebilir. Planını zorlamaktansa üzerinde ince ayar yapmak daha iyi.',
        '26 Temmuz’dan itibaren Jüpiter 2. evine geçiyor. Gelir, sahip oldukların ve kendi değerini hissetme biçimin o zaman ön plana çıkıyor; ücret ya da maaş konuşmak için uygun bir zaman. Satürn bütün yıl 9. evinde, burcunla üçgen açıda. Sabır gösterdiğin sürece eğitimi, diplomaları ve yurt dışıyla bağlantıları destekliyor.',
      ],
      firstHalf: [
        'Yılın ilk yarısı senin: Jüpiter burcunda, 21 Şubat’tan itibaren Mars da. 6 Şubat’taki tutulma gözünü ilişkilerine çeviriyor. Mars seni 1 Nisan’a kadar hâlâ frenliyor; Nisan’dan sonra işler hareketleniyor.',
        'Merkür 10 Haziran–4 Temmuz arasında geri çekilme ve arkadaşlık alanlarında geri ilerliyor. Yaz gelmeden önce kendine bilinçli bir mola ver. Kalabalıktan biraz uzaklaşmak, Ağustos’un yoğun günlerine daha toplu girmeni sağlayabilir.',
      ],
      secondHalf: [
        'Temmuz sonunda Jüpiter burcundan ayrılıyor, 27 Temmuz’da Venüs geliyor ve 2 Ağustos’ta tam Güneş tutulması Aslan burcuna düşüyor. Böyle anlar, bilinçli bir yeni başlangıcın tohumunu atmak için uygun. 17 Ağustos’taki Ay tutulması, bu yeni başlangıcın ilişkilerine nasıl uyduğunu soruyor.',
        'Sonbahar daha sakin. Merkür Ekim’de ev ve iletişim alanlarında geri hareket ediyor, Satürn de 9 Ağustos ile 24 Aralık arasında geri. İkisi de bir sonraki yılı planlamadan önce bu yılı sindirmeye davet ediyor.',
      ],
    },
    virgo: {
      description:
        'Başak burcu 2027 yorumu: 26 Temmuz’dan itibaren Jüpiter burcunda, yeni bir döngü başlıyor. Aşk, kariyer, para, yılın iki yarısı ve tarihler.',
      summary: [
        '2027 senin için iki yarıya bölünüyor: Temmuz sonuna kadar Aslan burcundaki Jüpiter sessizce bir şey hazırlıyor, 26 Temmuz’dan itibaren ise senin burcunda.',
        'Böylece seni daha görünür ve daha umutlu kılabilecek, on iki yıllık yeni bir büyüme döngüsü başlıyor.',
        'Yılın başında ise Mars ve burcundaki bir Ay tutulması, kendine karşı sabırlı olmanı istiyor.',
      ],
      love: [
        'Yönetici gezegenin Merkür 9 Şubat–3 Mart arasında geri hareket ediyor ve bu harekete Balık burcunda, yani ilişkiler evinde başlıyor. 21 Şubat’taki yarı gölge Ay tutulması da senin burcuna düşüyor. Şubat’ta bir ilişkide nerede fazla verdiğin ya da nerede az söylediğin ortaya çıkabilir. Rahatsız edici, ama bir o kadar da netleştirici.',
        'Aşk için en güzel dönem yaz sonu. 26 Temmuz’dan itibaren Jüpiter burcunda, 20 Ağustos–14 Eylül arasında da Venüs ona katılıyor. O zaman daha fazla yer kaplamana, olduğun gibi görünmene izin verebilirsin. Satürn 2027’de 8. evinde duruyor. Güven ve yakınlık emek istiyor; ama oluştuklarında çok daha sağlam taşıyorlar.',
      ],
      career: [
        'Yılın başında Mars senin burcunda ve 10 Ocak–1 Nisan arasında geri hareket ediyor. Projeler daha uzun sürebilir, kendine kızmak enerjini tüketebilir. Bu zamanı gözden geçirmek ve düzeltmek için kullan. 14 Mayıs–15 Temmuz arasında Mars yeniden Başak burcunda, bu kez ileri hareketle. İlkbaharda olgunlaşan şeyleri şimdi hayata geçirebilirsin. Merkür 10 Haziran–4 Temmuz arasında geri hareketle kariyer alanına dönüyor; söz vermeden önce anlaşmaları kontrol et.',
        '26 Temmuz’dan itibaren burcundaki Jüpiter yeni kapılar aralıyor: daha fazla görünürlük, daha fazla özgüven, belki yeni bir rol. Parada Satürn ortak finanslar, krediler ve vergiler alanında. Burada düzen kurmak karşılığını verir. Ekim’de Merkür’ün geri hareketi para alanında sona eriyor. O dönemde faturalara ve sözleşmelere bir kez daha göz at.',
      ],
      firstHalf: [
        'İlk aylar daha çok içe dönük geçebilir. Jüpiter 26 Temmuz’a kadar 12. evinde, geri çekilme alanında duruyor, Mars da geri gidiyor. 21 Şubat’ta burcundaki Ay tutulması, uzun süredir seni yoran bir şeyi bırakmak için bir an olabilir.',
        'Mayıs ortasından itibaren burcuna dönen Mars ile enerji geri geliyor. Daha fazla hareket, net bir gün düzeni ve gerçek molalar bu enerjiyi iyi kullanmana yardım eder.',
      ],
      secondHalf: [
        '26 Temmuz’dan itibaren Jüpiter Başak burcunda ve yılın ikinci yarısının tonunu belirliyor: yola çıkış, yeni girişimler, daha fazla özgüven. Venüs de 20 Ağustos’ta onu izliyor.',
        'Ekim’de Merkür iletişim ve para alanların arasında geri ilerliyor. Satürn 9 Ağustos–24 Aralık arasında geri yönde. Yıl sonunda ortak parayı ve yükümlülükleri sakin kafayla düzene sokmak iyi gelebilir.',
      ],
    },
    libra: {
      description:
        'Terazi burcu 2027 yorumu: Satürn bütün yıl ilişkiler evinde. Aşk, kariyer, para, yılın iki yarısı ve önemli tarihler, astronomik hesaplarla.',
      summary: [
        '2027’de Satürn bütün yıl karşıt burcun Koç’ta duruyor ve ilişkileri yılının merkezine taşıyor.',
        'Temmuz sonuna kadar Jüpiter sana arkadaşlıklar, ekipler ve ağlar üzerinden kapılar açıyor.',
        'Sonbaharda sahne senin: Mars ve Venüs burcunda, Merkür de 28 Ekim’de yön değiştiriyor.',
      ],
      love: [
        '7. evindeki Satürn şunu soruyor: İlişkilerinde neye güvenebilirsin, başkaları sende neye güvenebilir? Çiftler için 2027 bir bağlılık yılı olabilir; bekârlar içinse gerçekte ne aradıklarının netleştiği bir yıl. 9 Ağustos’tan itibaren Satürn geri hareket ediyor, 24 Aralık’a kadar. İlkbaharda konuşulup karara bağlanan şeyler sonbaharda yeniden masaya gelebilir.',
        '15 Temmuz–2 Eylül arasında Mars burcunda ve isteklerini daha dolaysız dile getirmeni sağlıyor. 14 Eylül–8 Ekim arasında yönetici gezegenin Venüs onu izliyor. Bu haftalar yakınlık ve barışma için özellikle uygun. Merkür 7–28 Ekim arasında geri hareket ediyor ve Terazi burcunda yeniden düz harekete geçiyor. Bu dönemde yanlış anlaşılmaların üstünü örtmek yerine onları açıkça konuş.',
      ],
      career: [
        'Jüpiter 26 Temmuz’a kadar 11. evinde, burcunla altmışlık açıda. Meslektaşlar, arkadaşlar ve ağlar seni tek başına verilen mücadeleden daha ileri götürebilir. Merkür 10 Haziran–4 Temmuz arasında kariyer alanında geri ilerliyor; planlar ve başvurular o zaman ikinci bir tur istiyor. Satürn ilişkiler evinde olduğu için bu, sözleşmeler ve iş birlikleri için de geçerli: Titizce pazarlık et, rolleri yazılı olarak netleştir.',
        '26 Temmuz’dan itibaren Jüpiter 12. evine geçiyor. İşin büyük kısmı o zaman perde arkasında dönüyor. Konseptler, eğitim ya da henüz kamuya açılmamış bir proje için verimli bir dönem olabilir. Parada Merkür’ün geri hareketi 7 Ekim’de 2. evinde başlıyor. Ekim’de harcamalara ve hesap dökümlerine özellikle dikkatli bak.',
      ],
      firstHalf: [
        'Yılın ilk yarısı sosyal. Jüpiter arkadaşlıkları ve ortak planları besliyor, 13 Nisan’dan itibaren de yeniden ileri gidiyor. 9 Şubat–3 Mart arasında Merkür iş ve aşk alanlarında geri hareket ediyor. Bu dönemde işteki anlaşmaları yazıya dökmek daha iyi.',
        'Koç burcundaki Satürn bütün bu süre boyunca hissediliyor. İlişkiler netlik istiyor ve bu, uzun vadede onlara iyi geliyor. Belirsiz kalan bir konuyu ertelemek yerine sakin bir dille açmak, yükünü hafifletebilir.',
      ],
      secondHalf: [
        'Temmuz ortasından itibaren işler kişiselleşiyor: Mars 15 Temmuz’da burcuna giriyor, 18 Temmuz’daki Ay tutulması da ev ve aile alanına düşüyor. Ardından Jüpiter 12. evine, geri çekilme alanına geçiyor. İhtiyaç duyduğunda kendine dinlenme izni ver.',
        'Eylül ve Ekim, burcundaki Venüs ile Merkür’ün ayları. 24 Aralık’ta Satürn yeniden ileri gitmeye başladığında, hangi ilişkileri yeni yıla taşımak istediğini genellikle daha net bilirsin.',
      ],
    },
    scorpio: {
      description:
        'Akrep burcu 2027 yorumu: Jüpiter Temmuz’a kadar kariyerini destekliyor, tutulmalar işi ve yuvayı hareketlendiriyor. Aşk, para ve tarihler.',
      summary: [
        '2027’de Jüpiter Temmuz sonuna kadar mesleki hedeflerini ışığa çıkarıyor; tutulmalar da kariyer ile yuva arasındaki gerilimi canlı tutuyor.',
        'Satürn bütün yıl gündelik hayatta disiplin istiyor: işte, rutinlerde ve enerjini nasıl kullandığında.',
        'Sonbahar, burcunda Mars ve Venüs ile senin kişisel doruk noktan oluyor.',
      ],
      love: [
        'Venüs yılın başında 7 Ocak’a kadar, sonra da 8 Ekim–1 Kasım arasında yeniden senin burcunda. Mars da 2 Eylül–16 Ekim arasında ona eşlik ediyor. Böylece sonbahar, çekim gücünü en çok hissettiğin ve yaydığın dönem oluyor. Merkür 7–28 Ekim arasındaki geri hareketine Akrep burcunda başlıyor. Eski meseleler ya da geçmişten bir aşk kapını çalabilir. Bu dönemde kararlarını yalnızca içgüdüne bırakma.',
        'Kışın sonunda Merkür 9 Şubat–3 Mart arasında aşk ve aile alanların arasında geri ilerliyor. Birlikte nasıl bir hayat kurmak istediğin üzerine yapılan konuşmalar o zaman sabır istiyor. 6 Şubat ve 17 Ağustos tutulmaları ev alanına düşüyor. Bu, ilişkilerde oturulacak yer ve aile planlarıyla ilgili soruları gündeme getirebilir.',
      ],
      career: [
        'Jüpiter 26 Temmuz’a kadar 10. evinde, burcunla kare açıda. Görünürlük ve gelişim için fırsatlar getiriyor, ama aynı anda çok fazlasını isteme cazibesini de. 2 Ağustos’taki tam Güneş tutulması da kariyer alanında ve bir yönü bilinçli olarak seçmek için uygun. 26 Temmuz’dan itibaren Jüpiter, ağların ve grupların sana destek olduğu 11. evine geçiyor.',
        'Satürn bütün yıl 6. evinde. Gündelik çalışma düzeninin uzun vadede sürdürülebilir olup olmadığını soruyor: molalar, iş akışları, üstlendiğin yükün miktarı. Parada Merkür 10 Haziran–4 Temmuz arasında geri hareketle ortak finanslar alanına dönüyor. Sözleşmeler, krediler ya da paylaşılan masraflar o zaman ikinci bir kontrolü hak ediyor.',
      ],
      firstHalf: [
        'Yılın ilk yarısında meslek ağır basıyor. Jüpiter geri hareket ettiği sürece, yani 13 Nisan’a kadar, pek çok şey sessizce olgunlaşıyor; ilkbaharda şekil alabilir. 6 Şubat’taki halka Güneş tutulması ev alanına düşüyor. Kariyer bu kadar çok şey isterken sığınağın gerçekte ne kadar iyi?',
        'Mars 10 Ocak–1 Nisan arasında geri gidiyor ve bu süre boyunca ağlar ve kariyer alanlarında duruyor. Ekip çalışması ağır aksak ilerliyor gibi gelebilir. Nisan’dan itibaren işler kolaylaşıyor.',
      ],
      secondHalf: [
        'Ağustos, 2 Ağustos’taki tam Güneş tutulması ve 17 Ağustos’taki Ay tutulmasıyla iş ile özel hayatın nasıl bir arada durduğu sorusunu geri getiriyor. Sonrası daha kişisel: Mars 2 Eylül’de, Venüs 8 Ekim’de burcuna giriyor. Yılın bu son çeyreğinde kendi ihtiyaçlarını yeniden ön plana koymak sana iyi gelebilir.',
        'Merkür 7 ile 28 Ekim arasında geri hareket ediyor; senin burcunda başlıyor, geri çekilme alanında bitiyor. Satürn 9 Ağustos–24 Aralık arasında iş alanında geri ilerliyor. Sonbaharın sonunu bir atılım zamanından çok bir toparlanma dönemi olarak planla.',
      ],
    },
    sagittarius: {
      description:
        'Yay burcu 2027 yorumu: Yönetici gezegenin Jüpiter Temmuz’a kadar ufkunu açıyor, sonra kariyer öne çıkıyor. Aşk, para, yılın iki yarısı ve tarihler.',
      summary: [
        '2027’de yönetici gezegenin Jüpiter 26 Temmuz’a kadar burcunla üçgen açı yapıyor ve ufukları açıyor: yolculuklar, öğrenme, yeni bakış açıları.',
        'Temmuz sonundan itibaren kariyer ön plana geçiyor, çünkü Jüpiter hedefler ve sorumluluk alanına giriyor.',
        'Satürn bütün yıl, bağlanmaya hazır olduğun sürece kalbine yakın olanı güçlendiriyor.',
      ],
      love: [
        'Venüs 2027’de burcunu iki kez ziyaret ediyor: 7 Ocak–3 Şubat ve 1–25 Kasım arasında. İnsanlara daha kolay yaklaştığın haftalar bunlar. Satürn bütün yıl 5. evinde, aşk ve yaratıcılık alanında. Bu aşkı ağırlaştırmıyor ama daha ciddi kılıyor. Özen gösterdiğin şey büyüyor; yalnızca kenarda bıraktığın şey ise cazibesini yitiriyor.',
        'Uranüs İkizler burcunda, yani ilişkiler evinde kalmayı sürdürüyor. Partnerin özgür alana ihtiyaç duyuyor, belki sen de. Merkür 10 Haziran–4 Temmuz arasında geri hareketle bu alana giriyor. Yakınlık ve mesafe üzerine konuşmalar, acele etmediğinde daha iyi sonuç verir.',
      ],
      career: [
        'Jüpiter 26 Temmuz’a kadar 9. evinde. Eğitim, üniversite, yurt dışıyla projeler ya da kendi yazıların iyi bir yıldızın altında. 21 Şubat’taki yarı gölge Ay tutulması kariyer alanına düşüyor ve orada neyin kapanmak istediğini gösteriyor. Mars 10 Ocak–1 Nisan arasında geri hareket ediyor, önce kariyer alanında. Bir proje ilerlemeden önce bir süre duraklayabilir.',
        '26 Temmuz’dan itibaren Jüpiter Başak burcunda, 10. evinde. Bu sorumluluk, görünürlük ya da bir sonraki mesleki adım anlamına gelebilir; çoğu zaman daha fazla emekle birlikte. Parada Merkür geri hareketine 10 Haziran’da ortak finanslar alanında başlıyor. İmza atmadan önce sözleşmeleri ve paylaşılan harcamaları gözden geçir.',
      ],
      firstHalf: [
        'Yıl, burcunda Venüs ve sende yeni şeylere iştah uyandıran Jüpiter ile başlıyor. 9 Şubat–3 Mart arasında Merkür ev ve iletişim alanlarında geri hareket ediyor. Aile planları o zaman ikinci bir uzlaşma istiyor. Aceleyle söz vermek yerine evdeki herkesin fikrini dinlemek işini kolaylaştırır.',
        'Nisan’dan itibaren Jüpiter yeniden ileri gidiyor; uzun zamandır aklında olan bir yolculuk ya da eğitim şimdi şekil alabilir.',
      ],
      secondHalf: [
        'Temmuz sonunda Jüpiter kariyer alanına geçiyor ve yılın ikinci yarısı daha hedef odaklı hâle geliyor. Satürn 9 Ağustos–24 Aralık arasında aşk ve yaratıcılık alanında geri hareket ediyor. Kalbini gerçekten neye vermek istediğini sorgula. İlişkide, sanatta ya da bir hobide yarım gönülle sürdürdüğün şeyleri ayıklamak için iyi bir zaman.',
        'Sonbahar sana bol enerji veriyor: Mars 16 Ekim–25 Kasım arasında, Venüs 1–25 Kasım arasında burcunda. Merkür ise 7–28 Ekim arasında geri çekilme alanında geri hareket ediyor. Kasım’da harekete geçmeden önce kendine dinlenme payı bırak.',
      ],
    },
    capricorn: {
      description:
        'Oğlak burcu 2027 yorumu: Yönetici gezegenin Satürn ev ve aile konularında seni sınıyor. Aşk, kariyer ve para, yılın iki yarısı ve tarihler.',
      summary: [
        '2027’de yönetici gezegenin Satürn bütün yıl Koç burcunda ve evi, aileyi, iç temelini merkeze taşıyor.',
        'Temmuz sonuna kadar Aslan burcundaki Jüpiter ile güven, yakınlık ve ortak para konuşuluyor.',
        '26 Temmuz’dan itibaren Başak burcundaki Jüpiter bakış açını genişletiyor: yolculuklar, öğrenme ve yeni perspektifler.',
      ],
      love: [
        'Venüs 2027’de iki kez senin burcunda: 3 Şubat–1 Mart ve 25 Kasım–19 Aralık arasında. Bu haftalarda duygularını göstermek daha kolay gelebilir. Jüpiter 26 Temmuz’a kadar 8. evinde ilerliyor. Senin için gerçekten önemli olanı konuşmaya cesaret ettiğinde yakınlık derinleşebilir. Mesafeli görünme alışkanlığını biraz gevşetmek, yakınlarına seni daha iyi tanıma fırsatı verebilir.',
        '18 Temmuz’da, Güneş ilişkiler evin olan Yengeç burcundayken, senin burcunda bir yarı gölge Ay tutulması oluşuyor. O günlerde bir ilişkide alma ile verme arasındaki dengenin nerede bozulduğu görünür hâle gelebilir. Merkür 10 Haziran–4 Temmuz arasında tam bu alanda geri hareket ediyor. O haftalarda dinlemek, haklı çıkmaktan daha önemli.',
      ],
      career: [
        'Satürn 4. evinde, burcunla kare açıda. İş ile özel hayat zamanın için yarışıyor; nereyi yuva bildiğin sorusu bir sonraki terfiden daha önemli hâle geliyor. Merkür’ün geri hareketi 28 Ekim’de kariyer alanında sona eriyor. Sonbaharda üzerinden geçtiğin planlar ondan sonra daha sağlam durur.',
        'Parada 2027 bir yeniden düzenleme yılı. Jüpiter 26 Temmuz’a kadar ortak finanslar, krediler ve miras alanında; 6 Şubat ve 17 Ağustos tutulmaları ise Plüton’un da bulunduğu para alanına, Kova burcuna düşüyor. Neye bağımlı hâle geldiğine bak ve kendine hareket alanı yarat. Merkür 9 Şubat–3 Mart arasında geri hareketle bu alana dönüyor. İkinci bir bakış olmadan büyük para kararları verme.',
      ],
      firstHalf: [
        'İlk aylar para temasıyla şekilleniyor: 6 Şubat’taki tutulma, geri giden Merkür ve 1 Mart’a kadar burcunda duran Venüs. Mars 10 Ocak–1 Nisan arasında geri hareket ediyor ve eğitim ile ortak finanslar alanlarında bulunuyor. Planlanan yatırımlar o zaman daha fazla zaman isteyebilir.',
        'Haziran ve Temmuz’da ilişkiler ön planda; geri giden Merkür ilişkiler evinde dolaşıyor. Eski bir kırgınlığı konuşmak ya da yarım kalmış bir anlaşmayı yeniden ele almak için uygun haftalar.',
      ],
      secondHalf: [
        '18 Temmuz’da burcundaki Ay tutulmasının ardından Jüpiter 26 Temmuz’da Başak burcuna, burcunla üçgen açıya geçiyor. Bu, yılın ikinci yarısını yolculuklara, öğrenmeye ve güvene açıyor. Satürn 9 Ağustos–24 Aralık arasında ev alanında geri ilerliyor. Aile meselelerini sabırla düzene koymak için iyi bir zaman.',
        'Yıl sonunda kendi burcunda hareket başlıyor: Venüs 25 Kasım’dan itibaren, Mars da yine 25 Kasım’dan itibaren burcunda. 2028’e hızlı bir girişle adım atabilirsin.',
      ],
    },
    aquarius: {
      description:
        'Kova burcu 2027 yorumu: Burcunda iki tutulma, Temmuz’a kadar Jüpiter ilişkiler evinde. Aşk, kariyer, para ve önemli tarihler, hesaplanmış haliyle.',
      summary: [
        '2027 senin için yerini yeniden belirleme yılı: 6 Şubat’taki halka Güneş tutulması ve 17 Ağustos’taki Ay tutulması senin burcuna düşüyor.',
        '26 Temmuz’a kadar Jüpiter karşıt burcun Aslan’da duruyor ve ilişkileri, ortaklıkları yılın şanslı alanı yapıyor.',
        'Yılın ikinci yarısı içe, güvene, yakınlığa ve ortak kaynaklarla nasıl başa çıktığına yöneliyor.',
      ],
      love: [
        'Jüpiter 26 Temmuz’a kadar Aslan burcunda, 7. evinde. Bu dönemde başkaları sana çok şey verebilir; açık olursan bir ortaklık büyüyebilir. Aynı zamanda Mars 10 Ocak–1 Nisan arasında geri hareket ediyor ve 21 Şubat’tan itibaren Aslan burcunda. İlkbaharda uzun süredir için için yanan ilişki gerginlikleri yüzeye çıkabilir. Kontrolü biraz bırakmak ve karşındakine de alan tanımak, bu gerginliği yumuşatabilir.',
        '2 Ağustos’taki tam Güneş tutulması ilişkiler evine, 17 Ağustos’taki Ay tutulması ise senin burcuna düşüyor. İlişkideki “biz”, ne kadar “ben”e ihtiyaç duyuyor; senin “ben”in ne kadar “biz”e? Venüs 1–26 Mart arasında burcunda, 19 Aralık’tan itibaren de bir kez daha. İkisi de kendini göstermek için güzel zamanlar.',
      ],
      career: [
        'Satürn bütün yıl 3. evinde, burcunla altmışlık açıda. Düşüncede dayanıklılık isteyen her şeyi destekliyor: eğitimler, yazılar, sözleşmeler. Merkür 7–28 Ekim arasında kariyer ve eğitim alanların arasında geri hareket ediyor. O dönemde mesleki planları uygulamaya koymadan önce gözden geçir.',
        'Parada Merkür ilk geri hareketine 9 Şubat’ta 2. evinde başlıyor ve 3 Mart’ta senin burcunda yeniden düz harekete geçiyor. Gelir ve giderler Şubat’ta dikkatli bir bakışı hak ediyor. 26 Temmuz’dan itibaren Jüpiter 8. evinde: ortak finanslar, partnerle paylaşılan para, yatırımlar. Koşulları iyi bildiğin sürece orada bir şey açılabilir.',
      ],
      firstHalf: [
        '6 Şubat’ta burcundaki halka Güneş tutulması bir başlangıç işareti gibi hissedilebilir. Kendinde neyi yeniden yönlendirmek istiyorsun? Mart’ta Venüs burcuna geliyor. Geri giden Mars 1 Nisan’a kadar seni frenliyor; Nisan’dan sonra işler kolaylaşıyor.',
        'Merkür 10 Haziran–4 Temmuz arasında iş ve aşk alanların arasında geri hareket ediyor. Bu dönemde gündelik hayatına biraz boşluk bırak. Yarım kalan işleri bitirmek, yenilerine başlamaktan daha iyi hissettirebilir.',
      ],
      secondHalf: [
        'Ağustos yılının en yoğun ayı: 2 Ağustos’ta ilişkiler evinde tam Güneş tutulması, 17 Ağustos’ta senin burcunda Ay tutulması. Sonrasında Jüpiter Başak burcunda, yakınlık ve dönüşüm alanında. Yılın ikinci yarısı derinlere iniyor.',
        'Satürn 9 Ağustos–24 Aralık arasında iletişim alanında geri ilerliyor. Bekleyen anlaşmaları netleştir, yarım kalmış yazışmaları tamamla. 19 Aralık’tan itibaren Venüs yeniden burcunda ve seni yeni yıla dostça uğurluyor.',
      ],
    },
    pisces: {
      description:
        'Balık burcu 2027 yorumu: Satürn parana düzen getiriyor, Temmuz’dan itibaren Jüpiter ilişkiler evinde. Aşk, kariyer, para ve önemli tarihler.',
      summary: [
        '2027’de Satürn bütün yıl Koç burcunda, para ve öz değer alanında duruyor ve güvenliğini adım adım kurmaya davet ediyor.',
        '26 Temmuz’a kadar Jüpiter iş hayatını ve gündelik rutinlerini destekliyor.',
        'Ardından karşıt burcun Başak’a geçiyor ve ilişkiler yılının en önemli alanına dönüşüyor.',
      ],
      love: [
        'Yılın ikinci yarısı ilişkilerin zamanı: 26 Temmuz’dan itibaren Jüpiter 7. evinde. Karşılaşmalar, bağlar ve ortaklıklar daha fazla ağırlık, çoğu zaman da daha fazla sıcaklık kazanıyor. Bunun ilk işareti 21 Şubat’ta Başak burcundaki yarı gölge Ay tutulması. Şubat’ta bir ilişkide neye ihtiyaç duyduğun görünür hâle gelebilir.',
        'Mars 21 Şubat’a kadar, sonra yeniden 14 Mayıs–15 Temmuz arasında karşıt burcun Başak’ta. Bu dönemlerde sürtüşmeler yaşanabilir, ama çekim de güçlü olabilir. 26 Mart–20 Nisan arasında Venüs senin burcunda. Yılın ilk yarısında şımartılmak ve şımartmak için en güzel dönem bu.',
      ],
      career: [
        'Jüpiter 26 Temmuz’a kadar 6. evinde, yani iş ve gündelik düzen alanında. Yeni görevler, daha iyi işleyen süreçler ya da daha sıcak bir ekip, aktif olarak aradığında mümkün. Mars 10 Ocak–1 Nisan arasında geri hareket ediyor ve tam bu alanda sona eriyor. İlk çeyrekte zorla ilerlemektense gözden geçirmek daha akıllıca.',
        'Parada Koç burcundaki Satürn, ne kadar düzenin sana iyi geldiğini gösteriyor: bir bütçe, bir birikim planı, emeğin için net fiyatlar. Bütün yıl orada kalıyor, 9 Ağustos’tan itibaren de geri hareket ediyor. 24 Aralık’a kadar ilkbaharda verdiğin maddi kararları gözden geçirmek için zaman var. Merkür 7–28 Ekim arasında eğitim ve ortak finanslar alanların arasında geri ilerliyor. Bu dönemde sözleşmeleri dikkatle oku.',
      ],
      firstHalf: [
        'Yıl düşünceli başlıyor. Merkür 9 Şubat’ta senin burcunda geri harekete başlıyor ve 3 Mart’a kadar geri çekilme alanına doğru ilerliyor. Doğum günün civarında planları hemen uygulamak yerine sakin kafayla gözden geçirmek değerli. 21 Şubat’taki Ay tutulması gözünü ilişkilerine çeviriyor.',
        'İlkbaharda Venüs burcuna geliyor; gündelik hayattaki Jüpiter desteğiyle pek çok şey daha kolay akabilir. 10 Haziran–4 Temmuz arasında Merkür aşk ve aile alanlarında geri hareket ediyor. Eski duygular yeniden kapını çalabilir. Onları geri itmek yerine dinlemek, sana gerçekte ne istediğini hatırlatabilir.',
      ],
      secondHalf: [
        '26 Temmuz’dan itibaren Jüpiter Başak burcunda ve yılın ikinci yarısı ilişkilerine ait: ortaklık, eşit düzeyde dostluklar, iş birliği. Satürn 9 Ağustos–24 Aralık arasında para alanında geri ilerliyor. Harcamalarını ve yükümlülüklerini sakin bir şekilde gözden geçir.',
        'Ekim, Merkür’ün yılın üçüncü geri hareketini getiriyor. Yıl sonunda Satürn yeniden ileri gitmeye başladığında, sana gerçekten neyin güven verdiğine dair daha net bir his edinebilirsin.',
      ],
    },
  },
}
