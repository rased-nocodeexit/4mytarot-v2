/**
 * Aylık burç yorumları, Şubat 2027, Turkish. Written natively for readers in Turkey from the same
 * computed sky and the same key days as the German issue (de-2027-02.ts), not translated word for
 * word. Every dated statement follows from the computed sky of February 2027
 * (src/features/astro/monthly/sky.ts, Central European Time; Turkey time TSİ = CET + 2 hours) and
 * is checked in src/features/astro/monthly/content.test.ts:
 *   1 Şubat   Mercury moves from Aquarius into Pisces (02:26 CET)
 *   3 Şubat   Venus moves from Sagittarius into Capricorn (15:30 CET)
 *   6 Şubat   New Moon in Aquarius (16:56 CET = 18:56 TSİ), an annular solar eclipse (17° Aquarius)
 *   8 Şubat   Uranus stations direct at 1° Gemini (13:23 CET)
 *   9 Şubat   Mercury stations retrograde at 5° Pisces (18:35 CET), until early March
 *   14 Şubat  First Quarter Moon in Taurus (Sevgililer Günü)
 *   18 Şubat  Mercury falls back into Aquarius (13:17 CET); Sun enters Pisces (22:33 CET, which is
 *             00:33 TSİ on the 19th: the texts say "18 Şubat’ı 19’una bağlayan gece" where it matters)
 *   21 Şubat  Full Moon in Virgo (00:24 CET = 02:24 TSİ) with a penumbral lunar eclipse (2° Virgo);
 *             Mars moves retrograde from Virgo back into Leo (15:15 CET)
 *   28 Şubat  Last Quarter Moon in Sagittarius
 *   all month: Mars retrograde (since 10 January, until 1 April), Jupiter retrograde in Leo (until
 *   13 April), Saturn and Neptune in Aries, Pluto in Aquarius. Eclipses:
 *   src/features/astro/yearly/transits.ts (eclipsesOfYear).
 *   Moon in the signs: Sagittarius 1–2, Capricorn 2–5, Aquarius 5–7, Pisces 7–10, Aries 10–12,
 *   Taurus 12–14, Gemini 14–16, Cancer 16–18, Leo 18–20, Virgo 20–22, Libra 22–25, Scorpio 25–27,
 *   Sagittarius 27–28.
 * "Evler" are whole-sign solar houses counted from the sun sign, as in German. Sign names take the
 * "burcunda / burcuna" construction; suffixes on names use the typographic apostrophe ’.
 *
 * Editorial line: astrology as a mirror for reflection. No predictions of events, no health,
 * money or legal advice; "-ebilir", "davet ediyor", never "kesinlikle olacak". Informal "sen".
 */
import type { MonthlyIssue } from './index'

export const TR_2027_02: MonthlyIssue = {
  key: '2027-02',
  year: 2027,
  month: 2,
  published: new Date('2026-12-12T00:00:00Z'),
  modified: new Date('2026-12-12T00:00:00Z'),
  hubIntro:
    'Şubat 2027 burcuna neler getiriyor? Burada 12 burcun her biri için ayın aşkta, kariyerde, parada ve iç dünyanda nasıl hissettirebileceğini ve hangi günlerin öne çıktığını okuyabilirsin. Tarihler astronomik hesaplamaya dayanıyor; yorumlar ise bir kehanet değil, kendi düşüncelerine tutulan bir ayna.',
  hubOverview: [
    'Şubat iki geçişle açılıyor: 1 Şubat’ta Merkür Balık burcuna, 3 Şubat’ta Venüs Oğlak burcuna geçiyor. 6 Şubat’ta Türkiye saatiyle 18.56’da (Orta Avrupa saatiyle 16.56) Kova burcunda yeni ay oluşuyor ve bu yeni ay aynı zamanda halkalı bir Güneş tutulması. Astrolojide tutulma, sesi açılmış bir yeni ay gibi okunur. Topluluk, bağımsızlık ve geleceğe dair planlar sıradan bir başlangıçtan çok daha fazla ağırlık kazanıyor.',
    '8 Şubat’ta Uranüs, beş aylık geri hareketin ardından 1° İkizler’de yeniden ileri harekete geçiyor. Hemen ertesi gün, 9 Şubat’ta Merkür 5° Balık’ta duruyor ve Mart başına kadar geri gidiyor. 18 Şubat’ta Kova burcuna geri dönüyor; 18 Şubat’ı 19’una bağlayan gece de Güneş Balık burcuna geçiyor. Bu yüzden ayın ikinci yarısı hızlı imzalardan çok gözden geçirmeye, soru sormaya ve yarım kalanı yeniden ele almaya uygun.',
    'Sevgililer Günü’nde, 14 Şubat’ta, keyfin ve istikrarın burcu Boğa’da ilk dördün var. 21 Şubat’ın ilk saatlerinde Başak burcunda dolunay oluşuyor; ona yarı gölgeli bir Ay tutulması eşlik ediyor. Aynı gün geri giden Mars, Jüpiter’in de geri hareket ettiği Aslan burcuna dönüyor. Cesaret ve kendini ifade etme bu haftalarda uzun bir nefes istiyor. 28 Şubat’ta Yay burcundaki son dördün ayı ileriye bakan bir notla kapatıyor.',
  ],
  signs: {
    aries: {
      description:
        'Koç burcu Şubat 2027 aylık burç yorumu: Mars 21 Şubat’ta Aslan’a dönüyor, tutulma arkadaşlık evinde, Venüs kariyerde. Aşk, iş ve önemli günler.',
      teaser: 'Yönetici gezegenin Mars 21 Şubat’ta geri hareketle gönül evine dönüyor; 6 Şubat’taki tutulma ise arkadaş çevreni yeniden düzenliyor.',
      overview: [
        'Şubat sana dışarıdan çok içeriden hissedilen bir kayma getiriyor. 6 Şubat’ta Kova burcundaki yeni ay, yani halkalı Güneş tutulması, on birinci evine düşüyor: arkadaşlar, gruplar ve geleceğe dair planlar. Uzun süre içinde rahat ettiğin bir çevrenin artık sana tam uymadığını ya da yeni bir topluluğun seni kendine çektiğini fark edebilirsin.',
        'Yönetici gezegenin Mars geri hareketine devam ediyor ama 21 Şubat’ta Başak’tan çıkıp yeniden Aslan burcuna geçiyor. Böylece odağın görevlerden ve günlük düzenden neşeye, aşka ve yaratıcılığa kayıyor. Sonbaharda bu alanda başlattığın bir şey yeniden masaya gelebilir. Satürn ve Neptün bütün ay senin burcunda; dayanıklılık ile kendine dair net bir resmin birbirinden ayrılmadığını hatırlatıyorlar.',
      ],
      love: [
        'Aşkta Şubat bir yeniden karşılaşma ayı. 21 Şubat’tan itibaren Mars, Jüpiter’in zaten geri hareket ettiği beşinci evinde geri ilerliyor. Eski bir sevgili, birlikte geçirilecek zamana dair eski bir hayal ya da bir zamanlar paylaştığınız bir hobi yeniden gündeme gelebilir. Bu duygunun bugüne mi ait olduğunu, yoksa sadece güzel bir anı mı olduğunu acele etmeden tart.',
        'Sevgililer Günü’nde, 14 Şubat’ta, ilk dördün Boğa burcunda, değerler ve keyif evinde oluşuyor. Küçük ama düşünülerek seçilmiş bir hediye büyük jestlerden daha çok şey anlatır. Bekârsan, bir buluşmaya evet demeden önce gerçekte ne aradığını kendine sor.',
      ],
      career: [
        'Venüs 3 Şubat’ta Oğlak burcuna, kariyer evine geçiyor ve ayın geri kalanında orada kalıyor. Nezaket ve güvenilirlik şimdi sana kapı açıyor, özellikle yöneticiler ya da önemli müşteriler karşısında. Rolün hakkında yapacağın bir konuşma, korktuğundan çok daha rahat geçebilir.',
        'Merkür 9 Şubat’ta Balık burcunda, on ikinci evinde geri harekete başlıyor. Perde arkasında bekleyen yarım işler yeniden kapını çalabilir. 18 Şubat’tan itibaren Kova burcunda ilerlerken sosyal çevreni etkiliyor: Eski bir bağlantı yeniden işe yarayabilir. 21 Şubat’taki Başak dolunayı günlük iş düzenini aydınlatıyor. Parada ise Boğa’daki ilk dördün soğukkanlı bir durum tespitinden yana.',
      ],
      wellbeing: [
        '18 Şubat’tan sonra Güneş Balık burcunda, geri çekilme evinde. Bir ateş burcu için bu bazen boşta çalışmak gibi hissettirebilir. Oysa tam şimdi doğum günü ayın için güç topluyorsun. Bilerek programsız akşamlar planla, fırsat buldukça uykunu al ve geri giden Mars’ın sabırsızlığının seni sürüklemesine izin verme.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venüs Oğlak burcuna geçiyor', text: 'İşte cazibe: Desteğini istediğin birine yaklaşmak için güzel bir gün.' },
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Güneş tutulması arkadaşlık evinde. Bu yıl yanında hangi insanları görmek istiyorsun?' },
        { date: '2027-02-11', title: 'Ay senin burcunda', text: 'Kendi iradeni çok net hissediyorsun. Onu yüreğine yakın bir mesele için kullan.' },
        { date: '2027-02-21', title: 'Mars Aslan burcuna geçiyor', text: 'Yönetici gezegenin gönül evine dönüyor. Eski duygular dürüst bir bakışı hak ediyor.' },
      ],
    },
    taurus: {
      description:
        'Boğa burcu Şubat 2027 aylık burç yorumu: Güneş tutulması kariyer evinde, Sevgililer Günü’nde ilk dördün burcunda, Uranüs ileri. Aşk, para, önemli günler.',
      teaser: '6 Şubat’taki tutulma mesleki yolunu merkeze alıyor; Sevgililer Günü’nde ise ilk dördün senin burcunda.',
      overview: [
        'Senin için Şubat, kariyerde bir makas değiştirme ayı. 6 Şubat’taki yeni ay, halkalı bir Güneş tutulması olarak onuncu evine, yani meslek yolu, itibar ve yön alanına düşüyor. Bir süredir içinde olgunlaşan bir karar daha belirgin hâle gelebilir. Bunun büyük bir adım olması gerekmiyor. Bazen insanın aslında nereye gitmek istediğini kendine itiraf etmesi yeterli.',
        '8 Şubat’ta Uranüs İkizler burcunda, gelir ve sahip olduklarının evinde yeniden ileri harekete geçiyor. Aylardır duran parayla ilgili değişimler yeniden kıpırdıyor. Yönetici gezegenin Venüs 3 Şubat’ta senin gibi bir toprak burcu olan Oğlak’a geçiyor ve içinde ufuk, öğrenme ve belki de dikkatle planlayacağın bir yolculuk isteği uyandırıyor.',
      ],
      love: [
        '3 Şubat’a kadar Venüs Yay burcunda, sekizinci evinde: İlk günler yakınlığa ve güvene ait. Ardından aşk genişliyor ve merak kazanıyor. Venüs dokuzuncu evindeyken farklı düşünen ya da başka bir yerden gelen insanlar ilgini çekebilir. Bir ilişkideysen, gündelik hayatın ötesine uzanan ortak bir plan ikinize de iyi gelir.',
        '14 Şubat’ta ilk dördün senin burcunda. Neyin hoşuna gittiğini çok iyi hissettiğin bir Sevgililer Günü. Mars 21 Şubat’a kadar flört ve romantizm evinde geri ilerliyor. Yeni âşık olduysan acele etmemek daha iyi. 21 Şubat’taki Başak dolunayı da aynı eve düşüyor ve neşeyi hesapsızca kutlamaya davet ediyor.',
      ],
      career: [
        'Kariyer evindeki tutulma şunu soruyor: İşin hâlâ yapabildiklerinle ve istediklerinle örtüşüyor mu? Merkür 9 Şubat’tan itibaren ekipler ve sosyal ağlar evin olan Balık burcunda geri gidiyor. Gruplar içindeki anlaşmalar ikinci bir bakışı hak ediyor. 18 Şubat’tan sonra Merkür yeniden Kova burcunda, kariyer evinde. Daha önce yaptığın bir öneri ya da bir yöneticiyle yarım kalan bir konuşma yeniden canlanabilir.',
        'Parada Uranüs yeni kıvılcımlar getiriyor. Ek gelir fikirlerini içgüdüyle hemen yakalamak yerine iyice incele. Satürn ve Neptün Koç burcunda, on ikinci evinde duruyor: Gece aklına düşen her endişe gün ışığında ayakta kalmaz.',
      ],
      wellbeing: [
        '18 Şubat’tan itibaren Güneş Balık burcunda, arkadaşlık evinde. Güvendiğin insanlarla geçen bir akşam seni tek başına verdiğin her moladan daha çok tazeleyebilir. 21 Şubat’ta Mars Aslan burcuna, ev evine geçiyor. Orada ortam hareketlenebilir. Yine de evini dinlenme alanı olarak koru ve büyük tadilat planlarını Mars yeniden ileri gidene kadar ertele.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Kariyer evinde Güneş tutulması: Hangi yöne doğru gelişmek istediğini not et.' },
        { date: '2027-02-08', title: 'Uranüs yeniden ileri harekete geçiyor', text: 'Gelirde hareket var. Para fikirlerin yeniden büyüyebilir, ama bir planla.' },
        { date: '2027-02-14', title: 'Boğa burcunda ilk dördün', text: 'Sevgililer Günü’nde Ay senin burcunda: Kendine ve sevdiklerine güzel bir şey ayır, tamamen kendi temponda.' },
        { date: '2027-02-21', title: 'Başak burcunda dolunay', text: 'Neşe ve yaratıcılık ışık altında. Hiçbir işe yaraması gerekmeden sana keyif veren ne?' },
      ],
    },
    gemini: {
      description:
        'İkizler burcu Şubat 2027 aylık burç yorumu: Uranüs burcunda ileri harekete geçiyor, Merkür kariyer evinde geri. Aşk, kariyer ve önemli günler.',
      teaser: 'Uranüs 8 Şubat’ta senin burcunda yeniden ileri gidiyor; bir gün sonra yönetici gezegenin Merkür kariyer evinde geri vitese takıyor.',
      overview: [
        '8 Şubat’ta Uranüs 1° İkizler’de yeniden ileri harekete geçiyor. Yaz sonundan beri senin burcunda geri ilerliyordu ve kendinde değiştirmek istediğin pek çok şey bu sürede hayata geçmekten çok içinde olgunlaştı. Artık bunlar dışarı çıkabilir. Belki yeni bir tarza, yeni bir duruşa ya da uzun zamandır yutkunduğun bir cümleyi söylemeye cesaret ediyorsun.',
        '6 Şubat’taki yeni ay, Kova burcunda halkalı bir Güneş tutulması olarak dokuzuncu evine düşüyor: öğrenme, yolculuk ve dünya görüşü. Kendi ufkunun ötesini düşünmek için güçlü bir itki bu. Bir eğitim, bir dil kursu ya da seni çağıran bir yer bu haftalarda daha somut bir hâl alabilir.',
      ],
      love: [
        'Venüs 3 Şubat’a kadar karşıt burcun Yay’da ilerliyor ve ilişkilerine sıcak bir ay başlangıcı hediye ediyor. Ardından Oğlak burcuna, sekizinci evine geçiyor. Aşk daha ciddi ve daha derin bir renk alıyor: Söz konusu olan güven, paylaştıklarınız ve birini gerçekte kendine ne kadar yaklaştırdığın.',
        '28 Şubat’ta Yay burcundaki son dördün ilişkiler evinde oluşuyor. Birlikte toparlanmak için iyi bir an: Ne işe yaradı, ne yük oluyor? Bekârsan, karşındaki insanda eskisinden farklı özelliklere dikkat ettiğini fark edebilirsin.',
      ],
      career: [
        'Yönetici gezegenin Merkür 1 Şubat’ta Balık burcuna, kariyer evine geçiyor ve 9 Şubat’ta orada geri harekete başlıyor. Sunumlar, iş başvuruları ve yöneticilerle yapılan anlaşmalar şimdi iki kat özen istiyor. Önemli mesajları göndermeden önce bir kez daha oku. 18 Şubat’tan itibaren Merkür Kova burcuna geri dönüyor; o andan sonra bilgini tazelemek ya da bir eğitim planlamak için zaman daha uygun.',
        'Aynı tarihte, 18 Şubat’ı 19’una bağlayan gece Güneş Balık burcuna geçiyor ve gözleri meslek yoluna çeviriyor. Şimdi görünür kıldığın şey fark ediliyor. Sosyal ağlar evindeki Koç burcunda duran Satürn, içtenlikle beslediğin bağlantıları ödüllendiriyor. Parada, Merkür Mart başında yeniden ileri gitmeden önce sözleşmeleri gözden geçirmekte fayda var.',
      ],
      wellbeing: [
        'Mars 21 Şubat’a kadar ev ve aile evinde geri ilerliyor; Başak burcundaki dolunay da tam bu alanı aydınlatıyor. Ailedeki gerginlikler ya da evdeki dağınıklık sana her zamankinden fazla enerji kaybettirebilir. Toparlanmış bir oda, aileden biriyle sakin bir telefon ya da evde geçen boş bir pazar sana iyi gelebilir. Sonrasında Mars iletişim evine geçiyor ve zihnin yeniden canlanıyor.',
      ],
      keyDays: [
        { date: '2027-02-08', title: 'Uranüs yeniden ileri harekete geçiyor', text: 'Burcundaki Uranüs yeniden hız kazanıyor. Kendinde hangi değişimi artık göstermek istiyorsun?' },
        { date: '2027-02-09', title: 'Merkür geri harekete başlıyor', text: 'Yönetici gezegenin kariyer evinde: E-postaları ve belgeleri onaylamadan önce iki kez oku.' },
        { date: '2027-02-15', title: 'Ay senin burcunda', text: 'Fikirlerle dolu bir gün. Hepsini yaz ve peşinden gideceğin birini seç.' },
        { date: '2027-02-21', title: 'Başak burcunda dolunay', text: 'Ev ve aile ışık altında: Sığınağının seni yeniden taşıması için neye ihtiyacı var?' },
        { date: '2027-02-28', title: 'Yay burcunda son dördün', text: 'İlişkiler masaya yatıyor. Açık bir konuşma nefes aldırır.' },
      ],
    },
    cancer: {
      description:
        'Yengeç burcu Şubat 2027 aylık burç yorumu: Venüs 3 Şubat’tan itibaren ilişkiler evinde, tutulma güven alanında, Mars para evinde. Aşk, iş, önemli günler.',
      teaser: 'Venüs 3 Şubat’ta karşıt burcuna geçip ayı ilişkiler için yumuşatıyor; Mars ise 21 Şubat’tan itibaren parayı gündeme taşıyor.',
      overview: [
        'Şubat seni derinlere götürüyor. 6 Şubat’taki yeni ay, aynı zamanda halkalı bir Güneş tutulması olarak sekizinci evine düşüyor: bağlılık, güven ve ortak kaynaklar. Neye yaslandığını ve belki de çoktan bırakman gereken neyi hâlâ sıkı tuttuğunu kendine sorabilirsin. Bir su burcu olarak bu tür süreçleri çoğu zaman adını koymadan önce hissedersin.',
        '21 Şubat’ta Mars geri hareketle Aslan burcuna, Jüpiter’in de geri gittiği para ve öz değer evine geçiyor. Harcamalar, fiyatlar ve emeğinin değeri sorusu ön plana çıkıyor. 18 Şubat’tan sonra Güneş, senin gibi bir su burcu olan Balık’ta, geniş ufuklar evinde ilerliyor. Bu da ayın sonuna doğru moralini belirgin biçimde yükseltiyor.',
      ],
      love: [
        '3 Şubat’ta Venüs karşıt burcun Oğlak’a geçiyor ve ay sonuna kadar orada kalıyor. İlişkiler için kışın en güzel dönemlerinden biri bu. Sevgi güvenilirlikle kendini gösteriyor: söz verdiğinde gerçekten orada olan biri. Bir ilişkideysen, önümüzdeki ayın ötesine uzanan ortak planları konuşmak için iyi bir zaman.',
        'Bekârsan, alışık olduğun hayranlıklardan daha sakin ve olgun görünen biriyle karşılaşabilirsin. Hemen kıvılcım çakmasa bile bu tanışmaya bir şans ver. Sevgililer Günü’nde Boğa’daki ilk dördün arkadaşlık evine düşüyor: İyi dostlarla geçen bir akşam da bir randevu kadar sıcaklık verebilir.',
      ],
      career: [
        'Mars 21 Şubat’a kadar iletişim ve kısa yolculuklar evin olan Başak burcunda geri ilerliyor; 21 Şubat’taki dolunay da oraya düşüyor. Pazarlıklar, telefonlar, komşularla ya da kardeşlerle yapılan anlaşmalar uzayabilir. Nazik ama kararlı kal. Kariyer evindeki Koç burcunda duran Satürn ve Neptün, belirsiz umutlar yerine net hedefler istiyor.',
        'Parada ayın ortası önemli. Merkür 9 Şubat’ta geri harekete başlıyor ve 18 Şubat’tan sonra sekizinci evinde geri ilerliyor. Krediler, ortak hesaplar ya da sigorta konuları dikkatle okunmalı. 21 Şubat’tan itibaren Mars para evinde: Canın sıkkınken yapılan alışveriş nadiren değer.',
      ],
      wellbeing: [
        '28 Şubat’ta Yay burcundaki son dördün günlük düzen ve alışkanlıklar evine düşüyor. Sana artık bir şey katmayan bir rutini bırakmaya davet ediyor. Uranüs 8 Şubat’ta on ikinci evinde yeniden ileri harekete geçiyor. Tam açıklayamadığın huzursuzluk artık çözülebilir. Sıcaklık, tanıdık bir yemek ve erken biten bir akşam bu ay zayıflık değil, kendine gösterdiğin özen.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venüs Oğlak burcuna geçiyor', text: 'Venüs ilişkiler evinde: Birkaç hafta boyunca bağlar daha sakin ve daha sağlam.' },
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Güven alanında tutulma: Daha özgür nefes almak için neyi bırakmak istiyorsun?' },
        { date: '2027-02-17', title: 'Ay senin burcunda', text: 'Duyguların berrak ve güçlü. Kendine iyi gelen bir şey yapmak için güzel bir gün.' },
        { date: '2027-02-21', title: 'Mars Aslan burcuna geçiyor', text: 'Para ve öz değer öne çıkıyor. Harcamadan önce bir kez düşün.' },
      ],
    },
    leo: {
      description:
        'Aslan burcu Şubat 2027 aylık burç yorumu: Mars 21 Şubat’ta burcuna dönüyor, Güneş tutulması ilişkiler evinde, Jüpiter geri. Aşk ve kariyer.',
      teaser: '6 Şubat’taki Güneş tutulması ilişkilerini sahneye çıkarıyor; 21 Şubat’ta da Mars senin burcuna geri dönüyor.',
      overview: [
        '6 Şubat’ta yeni ay karşıt burcun Kova’da oluşuyor ve halkalı bir Güneş tutulması. Senin için bu, ilişkilerin tutulması: partnerlik, yakın dostluklar ve iş ortaklıkları. Karşındakinden neye ihtiyaç duyduğunu ve kendinin neyi getirmek istediğini her zamankinden net hissedebilirsin.',
        '21 Şubat’ta Mars geri hareketle senin burcuna giriyor; Jüpiter de Aralık’tan beri burada geri gidiyor. Kendi burcunda iki gezegen fren yapıyor: Bu, el freni çekili araba sürmek gibi hissettirebilir. Bu zamanı sahneye çıkışını zorlamak yerine onu inceltmek için kullan. Şimdi hazırladığın şey baharda çok daha uzağa taşınır.',
      ],
      love: [
        'Tutulma ilişkiler evindeyken Şubat yarım işlerin ayı değil. Bir ilişkideysen, uzun süre ertelenen bir konu masaya gelebilir. 18 Şubat’tan itibaren Merkür geri hareketle Kova burcuna dönüyor: Bir kez yanlış giden bir konuşma ikinci bir şans buluyor. Cevap vermeden önce dikkatle dinle.',
        '3 Şubat’a kadar Venüs Yay burcunda, flört ve oyun evinde. İlk günler oyunbaz ve hafif. Sonra Oğlak burcuna, günlük iş evine geçiyor: Sevgi artık büyük jestlerden çok yardımseverlikle kendini gösteriyor. 28 Şubat’ta Yay burcundaki son dördün, eğlencenin de bakım istediğini hatırlatıyor.',
      ],
      career: [
        'Oğlak’taki Venüs 3 Şubat’tan itibaren iş gününü daha keyifli kılıyor. Çalışma arkadaşlarınla iş birliği kolaylaşıyor ve iş akışında yapacağın küçük iyileştirmeler karşılığını veriyor. Sevgililer Günü’nde Boğa’daki ilk dördün kariyer evine düşüyor: Bir projeyi bir adım ileri taşımak için iyi bir gün.',
        'Parada dikkatli olmakta yarar var. Mars 21 Şubat’a kadar ikinci evin olan Başak’ta geri ilerliyor ve 21 Şubat gecesindeki dolunay bu evi aydınlatıyor. Gelirlerine ve giderlerine çıkaracağın bir bilanço, nerede kendine iyi gelmeyecek kadar cömert olduğunu gösterir. Eğitim evindeki Koç burcunda duran Satürn kestirmelerden çok derinlemesine öğrenmeden yana.',
      ],
      wellbeing: [
        'Burcunda geri giden Mars ve Jüpiter seni sabırsızlaştırabilir. Belki de şu an mümkün olandan fazlasını istiyorsun. Keyif aldığın hareket, fazla enerjiyi ne kendine ne de başkalarına yöneltmeden atmana yardım eder. 18 Şubat’tan sonra yönetici gezegenin Güneş Balık burcunda, sekizinci evinde. O zaman düşünmek için ayrılan sakin saatler de parıltın kadar ayına ait.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Karşıt burcunda tutulma: Yanındaki insanlardan ne diliyorsun?' },
        { date: '2027-02-14', title: 'Boğa burcunda ilk dördün', text: 'İşte rüzgâr arkanda. Üzerinde çalıştığın şeyi göster.' },
        { date: '2027-02-19', title: 'Ay senin burcunda', text: 'Sıcak ve etkileyicisin. Seni seven insanlar arasında geçen bir akşam iyi gelir.' },
        { date: '2027-02-21', title: 'Mars Aslan burcuna geçiyor', text: 'Mars burcuna dönüyor. Atılmadan önce planla.' },
      ],
    },
    virgo: {
      description:
        'Başak burcu Şubat 2027 aylık burç yorumu: 21 Şubat’ta burcunda dolunay ve Ay tutulması, Merkür ilişkiler evinde geri. Aşk, kariyer ve önemli günler.',
      teaser: '21 Şubat’taki dolunay bir Ay tutulmasıyla birlikte senin burcunda; aynı gün geri giden Mars da Başak’tan ayrılıyor.',
      overview: [
        '21 Şubat’ın ilk saatlerinde dolunay senin burcunda oluşuyor ve ona yarı gölgeli bir Ay tutulması eşlik ediyor. Senin için ayın doruk noktası bu. Kendi burcundaki bir dolunay son aylarda neyi başardığını ve kendini nerede fazla zorladığını gösterir. Tutulma bu soruyu daha da büyütüyor: Kendine sadık kalmak için bundan sonra neyi farklı yapmak istiyorsun?',
        'Aynı gün geri giden Mars burcundan çıkıp on ikinci evin olan Aslan’a dönüyor. Sonbaharın sonundan beri üzerinde olan baskı hafifliyor. Mars Mayıs’ta sana bir kez daha uğrayacak. O zamana kadar gücünü gerçekte neye harcamak istediğini sakin sakin ayıklamak için vaktin var.',
      ],
      love: [
        'Yönetici gezegenin Merkür 1 Şubat’ta karşıt burcun Balık’a geçiyor ve 9 Şubat’ta orada geri harekete başlıyor. İlişkilerde yanlış anlamalar olabilir ya da eski bir konu geri dönebilir. Yavaş konuş, soru sor ve hemen en kötüsünü varsayma. 18 Şubat’ı 19’una bağlayan gece Güneş de Balık burcuna geçiyor ve karşındaki insanı dört hafta boyunca merkeze yerleştiriyor.',
        'Venüs 3 Şubat’ta Oğlak burcuna, aşk ve gönül keyfi evine geçiyor. Senin gibi bir toprak burcu: Romantizm artık ayağı yere basan ve gerçek bir his veriyor. Sade ama güzel bir akşama davet, dakikası dakikasına planlanmış bir Sevgililer Günü’nden daha çok şey anlatabilir.',
      ],
      career: [
        '6 Şubat’taki yeni ay, halkalı bir Güneş tutulması olarak günlük iş ve düzen evine düşüyor. Seni uzun süredir yoran bir çalışma biçimi değiştirilmek istiyor. Belki yeni bir görev çıkıyor karşına ya da sana zaman kazandıracak bir araca ihtiyacın olduğunu fark ediyorsun. Burada küçük değişiklikler köklü bir altüst oluştan daha etkili.',
        '8 Şubat’ta Uranüs İkizler burcunda, kariyer evinde yeniden ileri harekete geçiyor. Son zamanlarda takılı kalan bir iş değişikliği ya da yeni bir rol planı yeniden yuvarlanmaya başlıyor. Geri giden Merkür yüzünden yine de sözleşmeleri ve verdiğin sözleri aceleye getirmek yerine gözden geçir. Parada sekizinci evindeki Koç burcunda duran Satürn ortak yükümlülüklerde düzenden yana.',
      ],
      wellbeing: [
        'Kendi burcundaki bir dolunay seni her zamankinden hassas yapabilir. 21 Şubat civarında takvimini fazla doldurmamak işine yarar. Seni sakinleştiren şeylere zaman ayır: uzun bir yürüyüş, toparlanmış bir raf, bir kitap. 21 Şubat’tan itibaren Mars on ikinci evindeyken daha fazla uykuya ve sessizliğe ihtiyaç duyabilirsin. Bu bir geri adım değil, hazırlık.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venüs Oğlak burcuna geçiyor', text: 'Venüs gönül evinde: Neşe ve romantizm sade ve gerçek olabilir.' },
        { date: '2027-02-08', title: 'Uranüs yeniden ileri harekete geçiyor', text: 'Kariyerdeki değişimler yeniden hareketleniyor. Fikirlerini yazıya dök.' },
        { date: '2027-02-09', title: 'Merkür geri harekete başlıyor', text: 'Yönetici gezegenin karşıt burcunda: Bir şeyi nasıl kastettiğini bir kez daha söyle.' },
        { date: '2027-02-21', title: 'Başak burcunda dolunay', text: 'Burcunda dolunay ve Ay tutulması. Başardığını takdir et, seni tüketeni bırak.' },
      ],
    },
    libra: {
      description:
        'Terazi burcu Şubat 2027 aylık burç yorumu: Güneş tutulması gönül evinde, Venüs 3 Şubat’tan itibaren evde, Merkür iş düzeninde geri. Aşk ve kariyer.',
      teaser: '6 Şubat’taki tutulma aşk ve yaratıcılık evine düşüyor; yönetici gezegenin Venüs ise 3 Şubat’tan itibaren evini güzelleştiriyor.',
      overview: [
        '6 Şubat’taki yeni ay senin için kalbin yeniden başlangıcı. Senin gibi bir hava burcu olan Kova’da halkalı bir Güneş tutulması olarak beşinci evine düşüyor: aşk, oyun, yaratıcılık ve seni canlı hissettiren her şey. Belki bir tutkuyu yeniden keşfediyorsun ya da son zamanlarda kendine izin verdiğinden daha fazla neşe istediğini hissediyorsun.',
        'Yönetici gezegenin Venüs 3 Şubat’ta Oğlak burcuna, ev ve aile evine geçiyor. Ayın geri kalanında evin güç topladığın yer oluyor. 18 Şubat’ı 19’una bağlayan gece Güneş Balık burcuna, günlük iş evine geçiyor: O andan sonra gündelik hayat yeniden daha çok dikkat istiyor.',
      ],
      love: [
        'Tutulma gönül evindeyken bir flört, bir aşk ya da yaratıcı bir karşılaşma ayın rengini belirleyebilir. Bekârsan, kendini bağlamadan açık olabilirsin. Bir ilişkideysen, ikinizi de güldürecek yeni bir şeyi birlikte denemek için güzel bir zaman.',
        'Satürn ve Neptün bütün ay karşıt burcun Koç’ta. İlişkiler dürüstlük istiyor: Karşındakini nerede idealize ediyorsun, nerede fazla anlayış gösteriyorsun? Oğlak’taki Venüs buna sıcak bir çerçeve sunuyor. Evde geçen rahat bir akşam Sevgililer Günü’nün en güzel anı olabilir.',
      ],
      career: [
        'Merkür 9 Şubat’tan itibaren günlük iş evin olan Balık burcunda, 18 Şubat’tan sonra da Kova burcunda geri ilerliyor. İşte randevular kayabilir, programlar takılabilir ya da bitti sandığın işler geri dönebilir. Arada boşluk bırak ve neyin konuşulduğunu kayda geçir.',
        '21 Şubat’ta Mars geri hareketle Aslan burcuna, sosyal ağlar evine geçiyor; Jüpiter de orada geri gidiyor. Ekip projeleri sabır istiyor ve eski bir bağlantı yeniden ses verebilir. Parada 14 Şubat’taki Boğa ilk dördünü ortak harcamaları konuşmaya davet ediyor.',
      ],
      wellbeing: [
        'Mars 21 Şubat’a kadar on ikinci evinde geri ilerliyor ve aynı gün Başak dolunayı da oraya düşüyor. Ayın ilk yarısında kendine açıklayamadığın bir yorgunluk hissedebilirsin. Sakin akşamlar, müzik ve yükümlülüksüz zaman iç dengeni bulmana yardım eder. Dolunaydan sonra her şey belirgin biçimde hafifliyor.',
        '28 Şubat’ta Yay burcundaki son dördün iletişim evine düşüyor. Uzun süredir ertelediğin mesajlara cevap vermek için güzel bir gün.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venüs Oğlak burcuna geçiyor', text: 'Yönetici gezegenin ev alanına taşınıyor. Başkalarını davet etmeden önce kendine güzel bir köşe yarat.' },
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Gönül evinde Güneş tutulması: Neyi yeniden keyifle yapmak istiyorsun?' },
        { date: '2027-02-18', title: 'Güneş Balık burcuna geçiyor', text: 'Gündelik iş öne çıkıyor. Haftan seni düzenlemeden önce sen haftanı düzenle.' },
        { date: '2027-02-24', title: 'Ay senin burcunda', text: 'Denge ve güzellik günü. Uzun süredir ertelediğin bir kararı ver.' },
      ],
    },
    scorpio: {
      description:
        'Akrep burcu Şubat 2027 aylık burç yorumu: Güneş tutulması ev ve aile evinde, Sevgililer Günü’nde ilk dördün ilişkilerde, Mars kariyerde. Aşk ve iş.',
      teaser: '6 Şubat’taki tutulma evine dokunuyor; 21 Şubat’tan itibaren de yönetici gezegenin Mars kariyer evinde.',
      overview: [
        '6 Şubat’taki yeni ay, Kova burcunda halkalı bir Güneş tutulması olarak dördüncü evine düşüyor: ev, aile, kökler ve bir yere varmış olma hissi. Modern yönetici gezegenin Plüton da orada duruyor. Bu yüzden ayın başı köklerin üzerine ya da bundan sonra nasıl yaşamak ve oturmak istediğin üzerine düşündüğün bir zaman.',
        'Klasik yönetici gezegenin Mars 21 Şubat’ta geri hareketle Aslan burcuna, kariyer evine geçiyor; Jüpiter de orada geri gidiyor. Mesleki planlar uzayabilir, yukarıdan gelecek kararlar gecikebilir. Bu, dışarıya karşı savaşmak yerine konumunu sağlamlaştırmak için bir fırsat.',
      ],
      love: [
        'Sevgililer Günü’nde ilk dördün karşıt burcun Boğa’da, ilişkiler evinde. Gün, sevdiğin birine kalıcı bir şey hediye etmeye davet ediyor: zaman, ilgi, dürüst bir söz. Bekârsan, maceradan çok istikrara özlem duyduğunu hissedebilirsin.',
        'Merkür 1 Şubat’ta Balık burcuna, romantizm evine geçiyor ve 9 Şubat’ta orada geri harekete başlıyor. Hiç göndermediğin aşk mektupları ya da eski bir hoşlantı yeniden aklına gelebilir. 18 Şubat’ı 19’una bağlayan gece Güneş de bu eve geçiyor: Ayın sonuna doğru yakınlık ve oyun isteği büyüyor.',
      ],
      career: [
        'Venüs 3 Şubat’ta Oğlak burcuna, iletişim evine geçiyor. Pazarlıklar, görüşmeler ve yazılı talepler şimdi ikna edici bir nezaket ve netlik karışımıyla elinden kolayca çıkıyor. Merkür geri dönmeden önceki ilk yarıyı imza gerektiren her şey için kullan.',
        '21 Şubat’tan itibaren Mars onuncu evinde. İşte bir şeyler takılırsa, zaten değiştiremeyeceğin bir şeye karşı mı savaştığını kendine sor. 21 Şubat’taki Başak dolunayı sosyal ağlar evine düşüyor: Bir bağlantı işine yeni bir bakış açısı kazandırabilir. Parada 28 Şubat’taki Yay son dördünü aylık bir bilanço için iyi bir vesile.',
      ],
      wellbeing: [
        'Satürn ve Neptün bütün ay Koç burcunda, günlük düzen ve alışkanlıklar evinde. Uyku, yemek ve hareket için belirli saatler sana sandığından çok daha fazla dayanak sağlar. Ev evindeki tutulma, sığınağının daha fazla ilgiyi hak ettiğini düşündürüyor. Yalnızca sana ait bir köşe aç.',
        'Uranüs 8 Şubat’ta İkizler burcunda, sekizinci evinde yeniden ileri gidiyor. Kontrol ve güvenle ilgili sorular o zaman daha hafif gelebilir.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Ev alanında tutulma: Kendini gerçekten nerede güvende hissediyorsun?' },
        { date: '2027-02-14', title: 'Boğa burcunda ilk dördün', text: 'Karşıt burcunda Sevgililer Günü: Sevgini istikrarla göster.' },
        { date: '2027-02-21', title: 'Mars Aslan burcuna geçiyor', text: 'Yönetici gezegenin kariyer evinde: Atılmaktansa güç topla.' },
        { date: '2027-02-26', title: 'Ay senin burcunda', text: 'Sezgilerin keskin. Kişisel bir soruda onlara güven.' },
      ],
    },
    sagittarius: {
      description:
        'Yay burcu Şubat 2027 aylık burç yorumu: Venüs 3 Şubat’ta burcundan ayrılıyor, dolunay kariyerde, 28 Şubat’ta son dördün sende. Aşk, kariyer, para.',
      teaser: 'Venüs 3 Şubat’ta para evine geçiyor; 21 Şubat’taki dolunay ise mesleki yönünü ışık altına alıyor.',
      overview: [
        'Şubat’ın ilk günleri hâlâ burcundaki Venüs’ün etkisinde. 3 Şubat’ta Venüs Oğlak burcuna, para, sahip olunanlar ve öz değer evine geçiyor. Böylece bakış senin parıltından seni gerçekte neyin taşıdığı sorusuna kayıyor. Daha az göz alıcı ama yılın için belki daha önemli bir konu.',
        '6 Şubat’taki yeni ay, halkalı bir Güneş tutulması olarak üçüncü evine düşüyor: iletişim, öğrenme ve yakın çevre. Yeni fikirler, bir kurs ya da yazdığın veya konuştuğun bir proje burada başlayabilir. Yönetici gezegenin Jüpiter bütün ay Aslan burcunda geri gidiyor ve 21 Şubat’tan itibaren Mars da ona katılıyor. Yolculuk ve eğitim planları başlamadan önce olgunlaşıyor.',
      ],
      love: [
        '8 Şubat’ta Uranüs İkizler burcunda, ilişkiler evinde yeniden ileri harekete geçiyor. Son aylarda değişen bir ilişki yeniden hız buluyor. Bekârsan, seni şaşırtan biriyle karşılaşabilirsin. Beklenmedik olana alan aç ama kendini onda kaybetme.',
        'Merkür ve 18 Şubat’ı 19’una bağlayan geceden itibaren Güneş, Balık burcunda, ev evinde ilerliyor. Birlikte yaşamak, aile ya da ortak bir yer üzerine konuşmalar ağırlık kazanıyor. Merkür 9 Şubat’tan itibaren geri giderken yeni sözler vermek yerine aranızda hâlâ açık olanı netleştirmek daha iyi.',
      ],
      career: [
        '21 Şubat gecesindeki dolunay kariyer evine düşüyor ve ona yarı gölgeli bir Ay tutulması eşlik ediyor. Mars Kasım sonundan beri bu evdeydi, Ocak’tan beri geri gidiyordu ve aynı gün buradan ayrılıyor. İşte takılan şey görünür hâle geliyor: Bir proje sonuca ulaşabilir ya da bir yönün artık doğru olmadığını fark edebilirsin.',
        'Parada Oğlak’taki Venüs 3 Şubat’tan itibaren sakinlik ve sağduyu getiriyor; bir bütçe planı yapmana ya da fiyatları yeniden pazarlık etmene destek oluyor. Yaratıcılık evindeki Koç burcunda duran Satürn, çabuk atışları değil, sabır isteyen emeği ödüllendiriyor.',
      ],
      wellbeing: [
        '28 Şubat’ta son dördün senin burcunda. Hareketli bir ay için sakin bir kapanış: Seni yoran şeyi bırak ve bahara yer aç. Aslan burcunda geri giden Jüpiter ve Mars uzaklara gitme özlemini kabartabilir. Yakında küçük bir kaçamak, yeni bir kitap ya da yabancı bir mutfakla geçen bir akşam bile genişlik ihtiyacını giderebilir.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venüs Oğlak burcuna geçiyor', text: 'Venüs burcundan ayrılıyor. Şimdi mesele sana neyin güven verdiği.' },
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'İletişim evinde tutulma: Hangi fikri dünyaya taşımak istiyorsun?' },
        { date: '2027-02-08', title: 'Uranüs yeniden ileri harekete geçiyor', text: 'İlişkilerinde yeniden hareket var. Meraklı kal.' },
        { date: '2027-02-21', title: 'Başak burcunda dolunay', text: 'Kariyerin ışık altında. Neyin iyi gittiğini ve neyin değişmesi gerektiğini adlandır.' },
        { date: '2027-02-28', title: 'Yay burcunda son dördün', text: 'Ay senin burcunda: Bilançonu çıkar ve yeni ay için güç topla.' },
      ],
    },
    capricorn: {
      description:
        'Oğlak burcu Şubat 2027 aylık burç yorumu: Venüs 3 Şubat’tan itibaren burcunda, Güneş tutulması para evinde, Merkür geri. Aşk, kariyer, önemli günler.',
      teaser: 'Venüs 3 Şubat’ta senin burcuna geliyor ve ayın geri kalanında seni özellikle çekici kılıyor.',
      overview: [
        '3 Şubat’ta Venüs senin burcuna geçiyor. Ay sonuna kadar her zamankinden daha açık, daha sıcak ve daha ulaşılabilir görünüyorsun ve başkaları da bunu fark ediyor. Bir Oğlak duygularını nadiren yüksek sesle gösterir. Şimdi sevgiyi ve takdiri yalnızca vermek değil, kabul etmek de sana daha kolay geliyor.',
        'Üç gün sonra, 6 Şubat’ta yeni ay Kova burcunda, para ve öz değer evinde oluşuyor. Halkalı bir Güneş tutulması olduğu için mali düzenini yeniden kurmak için güçlü bir itki bu. Belki emeğini değerinin altında sattığını ya da bir harcamanın artık önceliklerine uymadığını fark ediyorsun.',
      ],
      love: [
        'Venüs burcundayken Şubat senin aşk ayın. Beğenilmek için kendini başka biri gibi göstermene gerek yok. Bir ilişkideysen, karşındakinin senin için ne kadar önemli olduğunu gösterebilirsin. Bekârsan, ilk başta alışılmadık gelse de davetleri kabul et.',
        '14 Şubat’ta ilk dördün Boğa burcunda, romantizm ve gönül keyfi evinde. Senin gibi bir toprak burcu için duygu ve keyif dolu bir Sevgililer Günü: güzel bir yemek, bir yürüyüş, içten bir iltifat. 3 Şubat’a kadar Venüs hâlâ Yay burcunda, on ikinci evinde; ilk günler daha sessiz ve içe dönük.',
      ],
      career: [
        'Merkür 1 Şubat’ta Balık burcuna, iletişim evine geçiyor ve 9 Şubat’ta orada geri harekete başlıyor. E-postalar, telefonlar, sözleşmeler: Kelimelerle ilgili her şey şimdi iki kat dikkat istiyor. Yanlış anlamalar kısa bir soruyla çoğu zaman çabucak çözülür. 18 Şubat’tan itibaren Merkür para evine geri dönüyor. Açık faturalar ve eski teklifler yeniden ortaya çıkabilir.',
        '21 Şubat’taki Başak dolunayı eğitim ve uzaklar evine düşüyor. Bir eğitim ya da yolculuk planı o zaman net bir şekil alabilir. Uranüs 8 Şubat’ta günlük iş evinde yeniden ileri gidiyor: Gündelik işteki yeni yöntemler yeniden hız kazanıyor.',
      ],
      wellbeing: [
        'Yönetici gezegenin Satürn bütün ay Koç burcunda, ev evinde duruyor. Oradaki sorumluluk büyük kalıyor. Ama burcundaki Venüs sayesinde elinde daha fazla hafiflik var. Sadece hoşuna giden şeylere izin ver: yeni bir giysi, masada çiçekler, hiçbir şey başarmak zorunda olmadığın bir akşam.',
      ],
      keyDays: [
        { date: '2027-02-03', title: 'Venüs Oğlak burcuna geçiyor', text: 'Venüs senin burcunda: Ayın geri kalanında çekiciliğin rüzgârı arkasına alıyor.' },
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Para evinde Güneş tutulması: Zamanın senin için ne değerde?' },
        { date: '2027-02-09', title: 'Merkür geri harekete başlıyor', text: 'Kelimelerini özenle seç: Önemli mesajları göndermeden önce bir kez daha oku.' },
        { date: '2027-02-14', title: 'Boğa burcunda ilk dördün', text: 'Gönül evinde Sevgililer Günü: Keyfe ve romantizme yer aç.' },
        { date: '2027-02-21', title: 'Başak burcunda dolunay', text: 'Uzaklara ve öğrenmeye özlem: Bu yıl gerçekten hangi hedefin peşine düşmek istiyorsun?' },
      ],
    },
    aquarius: {
      description:
        'Kova burcu Şubat 2027 aylık burç yorumu: 6 Şubat’ta burcunda yeni ay ve Güneş tutulması, Uranüs ileri, Mars ilişkiler evinde. Aşk ve kariyer.',
      teaser: '6 Şubat’ta yeni ay senin burcunda, halkalı bir Güneş tutulması olarak: yılın kişisel yeniden başlangıcı.',
      overview: [
        'Şubat senin için bir davul sesiyle başlıyor. 6 Şubat’ta yeni ay senin burcunda oluşuyor ve bu yeni ay halkalı bir Güneş tutulması. Astrolojide kişisel bir yeniden başlangıç için en güçlü anlardan biri bu. Önümüzdeki aylarda kendinin hangi hâlini yaşamak istiyorsun? Cevabı hemen bilmek zorunda değilsin ama soruyu ciddiye almaya değer.',
        'İki gün sonra modern yönetici gezegenin Uranüs, İkizler burcunda, neşe ve yaratıcılık evinde yeniden ileri harekete geçiyor. Kendi projelerine olan isteğin geri dönüyor. 18 Şubat’ta Merkür geri hareketle burcuna dönüyor, Güneş de o gece Kova’dan ayrılıyor. Ayın ikinci yarısı, ayın başında kurduğun düşünceleri yeniden işlemek için uygun.',
      ],
      love: [
        '21 Şubat’ta Mars geri hareketle karşıt burcun Aslan’a, Jüpiter’in de geri gittiği ilişkiler evine geçiyor. Bu ilişkilerde sürtüşme getirebilir. Eski çatışmalar kendini hatırlatabilir ya da ilerlemek istediğiniz hızların farklı olduğunu fark edebilirsin. Kaçmak yerine neye ihtiyacın olduğunu açıkça söyleyebilir, karşındakinin neye ihtiyaç duyduğunu da dinleyebilirsin.',
        'Venüs 3 Şubat’tan itibaren Oğlak burcunda, on ikinci evinde. Duygular şimdi daha çok gizlide büyüyor. Sessiz bir hoşlantı ya da henüz göstermek istemediğin bir sevgi kendi zamanını bulabilir.',
      ],
      career: [
        'Merkür 1 Şubat’ta Balık burcuna, para evine geçiyor ve 9 Şubat’ta orada geri harekete başlıyor. Faturaları, maaş konularını ve fiyatları şimdi iki kez kontrol et. 18 Şubat’ı 19’una bağlayan geceden itibaren Güneş de bu evde: Emeğinin ne kadar ettiği sorusu ağırlık kazanıyor. Para görüşmelerine doğaçlama girmek yerine iyice hazırlan.',
        '21 Şubat’taki dolunay sekizinci evine, yani ortak para ve yükümlülükler alanına düşüyor. Paylaşılan masrafları ya da açık sözleşmeleri düzene sokmak için iyi bir an. İletişim evindeki Koç burcunda duran Satürn belirsiz imalar yerine açık sözler istiyor.',
      ],
      wellbeing: [
        'Kendi burcundaki bir tutulma insanı sarsabilir. 6 Şubat civarında kendini her zamankinden huzursuz ya da enerjik hissedebilirsin. Kendine alan aç: tek başına bir yürüyüş, uzun bir uyku, değiştirmek istediğin şeylerin bir listesi. Burcundaki Plüton bu süreci derinleştiriyor. Değişim zaman ister ve sen o zamanı kendine tanıyabilirsin.',
        'Sevgililer Günü’nde Boğa’daki ilk dördün ev evine düşüyor. Kendi dört duvarın arasında geçen sakin bir akşam tam ihtiyacın olan şey olabilir.',
      ],
      keyDays: [
        { date: '2027-02-06', title: 'Kova burcunda yeni ay', text: 'Burcunda Güneş tutulması: Bu yıl kendinde neyi değiştirmek istediğini yaz.' },
        { date: '2027-02-08', title: 'Uranüs yeniden ileri harekete geçiyor', text: 'Modern yönetici gezegenin hız kazanıyor. Yaratıcı projeler yeni bir ivme buluyor.' },
        { date: '2027-02-09', title: 'Merkür geri harekete başlıyor', text: 'Para konuları sabır istiyor. Onay vermeden önce rakamları kontrol et.' },
        { date: '2027-02-18', title: 'Merkür Kova burcuna geçiyor', text: 'Merkür burcuna dönüyor. Ayın başındaki planlarını yeniden ele al.' },
        { date: '2027-02-21', title: 'Mars Aslan burcuna geçiyor', text: 'Mars karşıt burcunda: İlişkiler dürüstlük ve sabır istiyor.' },
      ],
    },
    pisces: {
      description:
        'Balık burcu Şubat 2027 aylık burç yorumu: Merkür burcunda geri, Güneş 18 Şubat’tan itibaren sende, dolunay ilişkiler evinde. Aşk ve kariyer.',
      teaser: 'Merkür 9 Şubat’ta senin burcunda geri harekete başlıyor; 18 Şubat’ta Güneş’le birlikte kendi mevsimin açılıyor.',
      overview: [
        '1 Şubat’ta Merkür senin burcuna geçiyor ve 9 Şubat’ta 5° Balık’ta durup ardından geri gitmeye başlıyor. Bu haftalarda düşüncelerin sık sık kendi etrafında dönüyor: Kim oldun ve neyi farklı yapmak istiyorsun? Bu bir kara kara düşünme değil, dürüst bir envanter. Aklına gelenleri yaz.',
        '18 Şubat’ı 19’una bağlayan gece Güneş senin burcuna geçiyor ve mevsimin başlıyor. Ondan önce, 6 Şubat’ta Kova’daki yeni ay, halkalı bir Güneş tutulması olarak on ikinci evine düşüyor. Ayın ilk yarısı böylece kapanışların ve vedaların zamanı. Şimdi bilinçli olarak bıraktığın şey, doğum günü ayınla birlikte gelmek isteyene yer açıyor.',
      ],
      love: [
        '21 Şubat gecesindeki dolunay karşıt burcun Başak’ta oluşuyor ve ona yarı gölgeli bir Ay tutulması eşlik ediyor. İlişkiler ışık altında: Ne veriyorsun, ne alıyorsun ve denge hâlâ yerinde mi? Kasım sonundan beri bu evde duran, Ocak’tan beri de geri giden Mars aynı gün buradan ayrılıyor. Son haftaların sürtüşmesi ardından yatışabilir.',
        'Burcunda geri giden Merkür yüzünden bir şeyi kastettiğinden farklı söyleyebilirsin. Nasıl anlaşıldığını sormak daha iyi. 3 Şubat’tan itibaren arkadaşlık evindeki Oğlak burcunda duran Venüs, sevdiğin insanların arkadaşlığını özellikle değerli kılıyor.',
      ],
      career: [
        'Venüs 3 Şubat’tan itibaren sosyal ağlarına sıcaklık getiriyor. Gruplardan, derneklerden ya da arkadaş çevrenden kişiler iş hayatında yardımcı olabilir. 21 Şubat’ta Mars geri hareketle Aslan burcuna, günlük iş evine geçiyor; Jüpiter de orada geri gidiyor. İşteki akış yavaşlayabilir. Yeni yükler almadan önce birikmiş işleri bitir.',
        'Parada Satürn ve Neptün Koç burcunda, ikinci evinde. Düzen ve rakamlarına net bir bakış sana umuttan daha çok yardım eder. 28 Şubat’taki Yay son dördünü kariyer evine düşüyor ve hedeflerinin bilançosunu çıkarmak için uygun.',
      ],
      wellbeing: [
        '18 Şubat’tan sonra Güneş senin burcundayken enerjin yavaş yavaş geri dönüyor. O zamana kadar işleri sakin tutabilirsin. Müzik, su, resim ya da sadece plansız saatler pillerini doldurmana yardım eder. Uranüs 8 Şubat’ta ev evinde yeniden ileri gidiyor. Evde ya da ailede takılı kalan değişimler yeniden akmaya başlıyor.',
      ],
      keyDays: [
        { date: '2027-02-01', title: 'Merkür Balık burcuna geçiyor', text: 'Merkür senin burcunda: Düşüncelerin daha imgesel, sözlerin daha kişisel.' },
        { date: '2027-02-08', title: 'Ay senin burcunda', text: 'Sezgine güvenebileceğin bir gün. Kendine zaman ayır.' },
        { date: '2027-02-09', title: 'Merkür geri harekete başlıyor', text: 'Merkür burcunda geri gidiyor. Gerçekten kastettiğini söyleyip söylemediğini kontrol et.' },
        { date: '2027-02-18', title: 'Güneş Balık burcuna geçiyor', text: 'Mevsimin başlıyor. Henüz sessiz gelse de kendini göster.' },
        { date: '2027-02-21', title: 'Başak burcunda dolunay', text: 'Karşıt burcunda Ay tutulması: İlişkiler dürüst bir denge istiyor.' },
      ],
    },
  },
}
