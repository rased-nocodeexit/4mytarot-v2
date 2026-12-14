/**
 * Çin burçları 2027 (Ateş Keçisi yılı, 6 Şubat 2027'den itibaren): Türkçe metinler, Türkiye
 * okuru için yazıldı. "Sen" hitabı, kehanet yok, sağlık ve para tavsiyesi yok.
 */
import type { Chinese2027Texts } from '../chineseHoroscope2027'
import { chineseDateFormatter } from '../chineseNewYear'

export const TR: Chinese2027Texts = {
  year: 2027,
  modified: new Date('2026-12-14T00:00:00Z'),
  hubMeta: {
    title: 'Çin Burçları 2027: Ateş Keçisi Yılı ve Burç Hesaplama',
    description:
      'Çin burçları 2027: Ateş Keçisi yılı 6 Şubat’ta başlıyor. Doğum yılına göre hayvanını hesapla, 12 burcun 2027 yorumunu ve yıl tablosunu incele.',
  },
  hubH1: 'Çin Burçları 2027: Ateş Keçisi Yılı',
  hubIntro:
    '2027 Çin yılı hangi hayvan? Keçi: Ateş Keçisi yılı 6 Şubat 2027’de başlar. Burada doğum yılına göre kendi hayvanını Yeni Yıl tarihleriyle birlikte bulabilir, bu yılın 12 hayvanın her biri için gelenekte ne anlama geldiğini okuyabilirsin.',
  bannerTitle: '2027: Ateş Keçisi Yılı (6 Şubat’tan itibaren)',
  bannerText:
    'Ateş Keçisi yılı (Dīng Wèi, 丁未) 6 Şubat 2027’de başlar ve 25 Ocak 2028’e kadar sürer. O güne kadar, 5 Şubat 2027 de dahil, Ateş Atı yılı sürer.',
  newYearTitle: 'Çin Yeni Yılı 2027: Tarih, Saat ve Hayvan',
  newYear: [
    '2027’de Çin Yeni Yılı, 6 Şubat 2027 Cumartesi gününe denk geliyor. Tarih her yıl değişir, çünkü yeni yıl genellikle kış gündönümünden sonraki ikinci yeni ayla başlar ve bu yeni ay Pekin saatine göre hesaplanır. Yılın Çin takvimindeki adı Dīng Wèi (丁未): Gök sapı Dīng yin ateşini, yer dalı Wèi ise Keçi’yi temsil eder. Bu ikili, 60 yıllık döngünün 44. yılıdır. Bir önceki Ateş Keçisi yılı 9 Şubat 1967’de başlamıştı, bir sonraki 2087’de gelir. Keçi yılı 25 Ocak 2028’e kadar sürer.',
    'Türkiye’den bakınca da tarih değişmez: Yeni Yıl Pekin saatine göre belirlendiği için Bahar Bayramı her yerde 6 Şubat’ta başlar. Yılı açan yeni ay Pekin’de saat 23:56’da, İstanbul’da ise 18:56’da gerçekleşir; yani Türkiye’de Cumartesi akşamı. Ailelerin bir araya geldiği geleneksel yılbaşı yemeği bir gün önce, 5 Şubat Cuma akşamı kurulur. Kutlamalar on beş gün sürer ve ayın on beşinci gününe denk gelen 20 Şubat 2027’deki Fener Festivali ile kapanır.',
    'Çin geleneği Keçi’yi yumuşak huylu, özenli ve sanata yatkın bir hayvan olarak tarif eder. Yılın yin ateşi çoğu zaman bir mum alevine benzetilir: Yakıp kavurmaz, ısıtır ve aydınlatır. Bu yüzden Ateş Keçisi yılı hızlı fetihlerden çok birlikteliğe, güzelliğe, el emeğine ve birbirini gözetmeye çağıran bir dönem olarak okunur. Dörtnala geçen Ateş Atı yılının ardından daha yavaş ve daha derin bir nefes gibi düşünülebilir.',
    'Her sistem hayvanı aynı gün değiştirmez. Dört Sütun (Bāzì) astrolojisinde yeni yıl, ilkbaharın başlangıcı sayılan Lìchūn ile 4 Şubat 2027’de döner. Bu sayfadaki hayvanlar ise ay takvimini, yani Yeni Yıl gününü esas alır. Ocak’ta ya da Şubat’ın ilk günlerinde doğduysan bir önceki yılın hayvanına ait olabilirsin; doğum gününü aşağıdaki yıl tablosunda kontrol edebilirsin.',
  ],
  tableTitle: 'Hangi hayvanım? Doğum yılına göre Çin burcu: 1930–2031',
  tableIntro:
    'Çin yılı 1 Ocak’ta değil, 21 Ocak ile 20 Şubat arasındaki bir günde başlar. Bu yüzden yılın ilk haftalarında doğanlar çoğu zaman bir önceki yılın hayvanına aittir. Örneğin 1990’da Yeni Yıl 27 Ocak’a denk geldi; 20 Ocak 1990’da doğan biri bu nedenle hâlâ Toprak Yılanı’dır ve 1989 satırına bakmalıdır. Tabloda her yılın hayvanını, elementini, yin ya da yang oluşunu, ilk ve son gününü bulabilirsin.',
  calculatorNote: 'Ocak’ta ya da Şubat başında mı doğdun? Doğum gününün yeni Çin yılına girip girmediğini yıl tablosundan kontrol et.',
  newYearFacts: [
    { label: 'Tarih', value: '6 Şubat 2027 Cumartesi' },
    { label: 'Hayvan', value: 'Keçi (yin)' },
    { label: 'Element', value: 'Ateş (gök sapı Dīng)' },
    { label: 'Süre', value: '6 Şubat 2027 – 25 Ocak 2028' },
    { label: 'Yeni ay', value: '18:56, Türkiye saati' },
    { label: 'Fener Festivali', value: '20 Şubat 2027 Cumartesi' },
  ],
  relationsTitle: 'On iki hayvan ve Ateş Keçisi: geleneksel ilişkiler',
  animalTitle: (_sign, name) => `${name} Burcu 2027: Ateş Keçisi Yılı`,
  animalH1: (_sign, name) => `${name}: Çin Burcu Özellikleri ve 2027 Yorumu`,
  animalMeta: {
    title: (_sign, name) => `Çin Burcu ${name} 2027: Yorum, Yıllar ve Özellikler`,
    description: (_sign, name, years) => `Çin burcu ${name}: Ateş Keçisi yılı 2027’de aşk, iş, aile ve gelenek. ${name} yılları: ${years}.`,
  },
  formatDate: chineseDateFormatter('tr-TR'),
  anchors: { year: (y) => `yil-${y}`, animal: 'yorum-2027', newYear: 'cin-yeni-yili-2027', table: 'yillar' },
  labels: {
    newYearOn: 'Yeni Yıl',
    tableLink: 'Yıl tablosuna git',
    yearHeader: 'Yıl',
    animalHeader: 'Hayvan',
    elementHeader: 'Element',
    startHeader: 'İlk gün',
    endHeader: 'Son gün',
    goatYears: 'Keçi yılları',
    love: 'Aşk',
    career: 'İş ve kariyer',
    family: 'Aile ve dostlar',
    wellbeing: 'İç huzur',
    tradition: 'Gelenek ve şans işaretleri',
    mantra: 'Mantra',
    question: 'Sana bir soru',
    hubLink: 'Çin Yeni Yılı 2027 ve 1930’dan bu yana tüm yıllar',
  },
  animals: {
    rat: {
      relation: 'Zarar (Liù Hài) · Su ile ateş',
      intro:
        'Yer dallarının klasik öğretisinde Fare ile Keçi arasında Liù Hài (子未害) adı verilen bir “zarar” bağı bulunur. Kelime kulağa sert gelse de anlatılan şey açık bir kavga değildir; daha çok aynı odada konuşup birbirini ıskalayan iki kişiyi andırır. Element tarafında da ince bir gerilim var: Fare suyu taşır, 2027 ise yin ateşinin yılıdır. Su ateşi bastırabilir, ama uzun süre ısının yanında kalırsa buharlaşır. Bu yüzden Ateş Keçisi yılı sana hızlı hamlelerden çok, enerjini kimse fark etmeden nerede tükettiğini sorma fırsatı verir.',
      love:
        'Aşkta zekân çoğu zaman en güçlü kartındır; hazır cevaplılığınla bir gerginliği tek cümlede dağıtabilirsin. Keçi yılı ise başka bir şeyi öne çıkarır: cevap vermeden önce gerçekten dinlemeyi. Gündelik koşturmada yutulan küçük kırgınlıklar, üst üste binip sessiz bir küskünlüğe dönüşmeden konuşulmayı hak ediyor. Bir ilişkin varsa, plansız ve acelesiz bir akşam, en iyi organize edilmiş hafta sonundan daha çok yakınlaştırabilir. Yalnızsan, yakınlığa izin vermek yerine onu sınayıp sınamadığına dürüstçe bakabilirsin.',
      career:
        'İş hayatında fırsatları çoğu kişiden önce görürsün. Ateş Keçisi yılı ise geleneksel yorumda ani atılımlardan çok ortak çalışmayı, yaratıcı üretimi ve sabrı onurlandırır. Belki 2027, çevrendeki ilişkiler ağını bir araç gibi kullanmak yerine onu özenle beslemek için uygun bir yıldır. Bir projeyi tek başına bitirmek cazip gelse de bir meslektaşının fikrine alan açmak, sana beklemediğin bir saygınlık getirebilir. Kontrolü hangi işlerde netlikten, hangilerinde huzursuzluktan elinde tuttuğunu ayırt etmek de yol gösterici olabilir.',
      family:
        'Ailende ve arkadaş çevrende çoğu zaman organize eden, hatırlatan, çözüm bulan kişi sensin. 2027 bu rolü bir süreliğine gevşetmen için bir davet gibi okunabilir. Halk yorumunda Fare ile Keçi arasındaki zarar ilişkisi en çok yakın insanlar arasındaki yanlış anlamalarla anılır: kastedildiği gibi ulaşmayan tek bir cümle. Kendi sonuçlarını sessizce çıkarmak yerine bir kez daha “Bunu nasıl demek istedin?” diye sormak, uzun bir hesaplaşmadan fazlasını çözebilir. Kimsenin bir şey planlamak zorunda olmadığı sade bir pazar kahvaltısı da bazen en iyi arabulucudur.',
      wellbeing:
        'Uzun süre ısının altında kalan su sessizce azalır. Bunu bir imge olarak al: Gün bittiği hâlde zihninin hâlâ hesap yaptığı anları fark etmeye çalış. Nehir kenarında bir akşam yürüyüşü, aklındaki açık soruları boşalttığın küçük bir defter ya da ekransız geçen sabit bir saat, kendine dönmene yardım edebilir.',
      tradition:
        'Gelenekte 2027’de Tai Sui’ye “zarar veren” burçlar arasında Fare de sayılır. Bu yüzden bazı insanlar yılın başında bir tapınağı ziyaret eder ya da üzerinde kırmızı bir eşya taşıyarak Tai Sui’ye saygı gösterir; bu bir korunma vaadi değil, eski bir adettir. Çin astrolojisinde Fare’nin şanslı sayıları geleneksel olarak 2 ve 3, renkleri ise mavi, altın ve yeşil olarak verilir. Bu renklerden birini taşımak, yılın başında küçük bir niyet hatırlatıcısı olabilir.',
      mantra: '“Yumuşak olmak beni küçültmez.”',
      question: 'Bu yıl hangi yakınına, cevap vermeden önce bir kez daha kulak vermek istersin?',
    },
    ox: {
      relation: 'Çatışma (Chōng) ve ceza (Xíng) · Toprak ateşle beslenir',
      intro:
        'On iki hayvanın çemberinde Öküz ile Keçi tam karşı karşıya durur. Gelenek bu duruşa Chōng (丑未冲), yani çatışma adını verir ve 2027’de senin burcun için “Tai Sui ile çatışmak” ifadesini kullanır; Tai Sui, yılın tanrısı olarak anılır. Kulağa dramatik gelse de karşında duran şey çoğu zaman yalnızca görmediğin tarafını gösterir. Keçi ruh hâline, güzelliğe ve duyguya göre yaşar; Öküz ise plana, göreve ve güvenilirliğe göre. İkisi de toprak burcudur ve yılın ateşi toprağı besler. Sürtünmenin yaşandığı yer, onu düzenine bir saldırı gibi görmezsen bir ısınma noktasına da dönüşebilir.',
      love:
        'Öküz sevgisini sözle değil, işle gösterir: tamir eder, taşır, yanında durur. 2027’de bu sessiz özeni zaman zaman kelimelere dökmek ilişkine yeni bir sıcaklık katabilir. Partnerin her zamankinden alıngan ya da duygusal görünüyorsa, bunu çözmen gereken bir arıza gibi görmek zorunda değilsin; bazen o ruh hâlinin kendi kendine geçmesine izin vermek yeter. Bekârsan, senden çok farklı düşünen insanları hemen eleyip elemediğine bakabilirsin. Bu yıl zıtlıkların sana anlatacak bir hikâyesi olabilir.',
      career:
        'İşte asıl gücün uzun soluklu olman. 2027’de iş akışları değişirse, görevler yeniden dağıtılırsa ya da bir proje beklenmedik bir yaratıcı dönüş isterse sabrın sınanabilir. Keçi ile yaşadığın gerilim, kararlılık ile esnekliğin birbirinin düşmanı olmadığını hatırlatıyor. Yerleşik bir yöntemi savunmadan önce yeni öneriyi bir hafta denemek, ekip içinde beklenmedik bir itibar doğurabilir. Büyük kararları aceleye getirmen gerekmiyor; sağlam gerekçeler yeterli.',
      family:
        'Ailede çoğu zaman sakin merkez sensin. Karşındaki burcun yılı eski rolleri yerinden oynatabilir: Belki biri senden daha fazla hafiflik bekliyor, belki de sen ilk kez daha çok destek istiyorsun. Gelenekte Öküz, Keçi ve Köpek birlikte bir ceza üçlüsü oluşturduğu için akrabalar arasındaki görev duygusuna bakmaya değer. Hangi sorumlulukları alışkanlıktan, hangilerini gerçekten inandığın için üstleniyorsun? Bambaşka hayatlar yaşayan dostlar 2027’de bakış açını şaşırtıcı biçimde genişletebilir.',
      wellbeing:
        'Çok ateş alan toprak ısınır, ama kurur da. Bu yıl hiçbir şey taşımak zorunda olmadığın saatler ayır: açık havada vakit, sevdiğin bir plak, yalnızca keyif için yapılan bir el işi. Senin için iyi hissetmek, yükü biri sormadan önce kendin yere bırakmak anlamına gelebilir. Bir bahçede toprakla uğraşmak ya da sakin bir Anadolu kasabasında ağır ağır dolaşmak, bu yıl sana tanıdık bir dinginlik verebilir.',
      tradition:
        'Öküz, 2027’de hem Tai Sui ile çatışan hem de “gücün cezası” (恃势之刑) denen ceza grubunda yer alan burçlardan biri sayılır. Gelenekte bu durumdaki kişiler yılın başında tapınağa gidip Tai Sui’ye saygılarını sunar ya da yanlarında kırmızı bir eşya veya muska taşır; bu bir sonuç vaadi olarak değil, adet olarak yaşatılır. Çin astrolojisinde Öküz’e uğurlu gelen sayılar 1 ve 4, renkler ise beyaz, sarı ve yeşildir.',
      mantra: '“Karşımda duran, bana kendi biçimimi gösterir.”',
      question: 'Bu yıl hangi alışkanlığını, onu korumak yerine bir kez esnetmeyi deneyebilirsin?',
    },
    tiger: {
      relation: 'Dal ilişkisi yok · Ağaç ateşi besler',
      intro:
        'Yer dalları öğretisi Kaplan ile Keçi arasında ne bir uyum ne de bir çatışma tanımlar. Asıl hikâye elementlerde saklı: Kaplan ağaç elementine aittir ve ağaç ateşi besler. Ateş Keçisi yılında sen bir bakıma yakıtsın. Cesaretin, fikirlerin ve enerjin çevrendekilere sıcaklık verebilir. Güzel bir imge bu, ama bir de öteki yüzü var: Durmadan veren, bir gün içten içe kül olur. 2027, ateşini kime ve neye verdiğini bilinçli olarak seçtiğin bir yıl olabilir.',
      love:
        'Aşkta dolaysız ve tutkulusun. Keçi yıla daha yumuşak, daha oyunbaz bir ton getirir; bu ton senin atılganlığını biraz törpüleyebilir. Belki şefkatin güçsüzlük değil, başka türlü bir güç olduğunu keşfedersin. Birlikte olduğun biri varsa, kimin kimi taşıdığına bir bak: Hep veren sensen, almayı öğrenmek de sana düşebilir. Yeni biriyle tanışırsan her şeyin ilk ay içinde netleşmesi gerekmiyor; Keçi yılı ağır ağır yaklaşmaları sever. Bir mektup, bir şiir ya da birlikte pişirilen bir yemek, büyük jestlerden daha uzun süre akılda kalabilir.',
      career:
        'İş hayatında bu yıl başkalarını peşinden sürükleyebileceğin sahneler çıkabilir: ekipler, girişimler, ortak projeler. Yalnızca emeğinin görünür olmasına ve sana hak ettiği biçimde geri dönmesine dikkat et. Coşku, açık ve adil anlaşmaların yerini tutmaz. Bir işi başlatma hevesi sende hep güçlüdür; 2027’de onu sonuna kadar götürecek ekip arkadaşlarını erkenden yanına almak, ateşin dağılmadan yanmasına yardım edebilir. Takdir beklediğin yerde bunu açıkça söylemek de cesaretin bir parçası.',
      family:
        'Dostlukların çoğu zaman birer macera gibidir: ortak planlar, yolculuklar, sabaha kadar süren sohbetler. Keçi yılında daha sessiz bağlılık biçimleri önem kazanabilir; sebepsiz bir telefon ya da biri zor bir gün geçirirken kapısını çalmak gibi. Ailende açık sözlülüğün ferahlatıcı bulunur, ama bazen farkında olmadan kırıcı da olabilir. 2027’de sözlerinin karşı tarafa nasıl ulaştığını daha sık sormak, yakınlarının seni yalnızca güçlü değil, dikkatli biri olarak da görmesini sağlayabilir.',
      wellbeing:
        'Dinlenmek bir Kaplan için çoğu zaman bir meydan okumadır. Ateş yılında molayı bir proje gibi planlamak işe yarayabilir: ulaşılamaz olduğun sabit saatler, rekor kovalamadan keyifle yaptığın bir hareket, kimseyi motive etmek zorunda olmadığın akşamlar. Kendine ayırdığın bu boşluklar, yakıtını yeniden toplamanın en sade yolu olabilir. Ormanda bir yürüyüş, ağaç elementine ait bir burç için ayrıca yerinde bir imgedir.',
      tradition:
        'Kaplan’ın Keçi ile klasik bir dal ilişkisi olmadığından gelenek 2027 için ona özel bir Tai Sui adeti öngörmez. Yine de Keçi yılının dostları sayılan Tavşan, Domuz ve At ile kurulan ortaklıkların bu yıl rahat bir zemin bulduğu söylenir; bu bir kural değil, eski bir yorumdur. Çin astrolojisinde senin şanslı sayıların geleneksel olarak 1, 3 ve 4; renklerin ise mavi, gri ve turuncu olarak sayılır.',
      mantra: '“Neyin için yanacağımı ben seçerim.”',
      question: 'Şu sıralar kime ya da neye, karşılığında hiçbir şey dönmeden enerji veriyorsun?',
    },
    rabbit: {
      relation: 'Üçlü uyum (Sān Hé) · Ağaç ateşi besler',
      intro:
        'Çin geleneğinde Domuz, Tavşan ve Keçi birlikte bir uyum üçgeni kurar: Sān Hé (亥卯未). Bu üçlü ağaç elementini temsil eder ve tam ortasında Tavşan durur. Keçi yılında tanıdık bir sofraya oturmuş gibisin; yılın öne çıkardığı incelik, güzellik duygusu ve başkasını gözetme hâli senin de doğanda var. Öte yandan ağaç ateşi besler. Bu da 2027’de en çok senin yumuşak yeteneklerine ihtiyaç duyulabileceği anlamına gelebilir: arabuluculuk, bir şeyi güzelleştirmek, insanların kendini rahat hissettiği ortamlar kurmak.',
      love:
        'Gelenek Keçi yılını Tavşan için aşkta sıcak bir dönem olarak anar. Buna yaslanmak yerine onu isteklerini daha açık dile getirmek için bir davet gibi görebilirsin. Tavşan tartışmadan kaçmayı sever ve bu sırada kendi söyleyecekleri çoğu zaman söylenmeden kalır. 2027, uyumun sessizlik değil, sıcaklıkla söylenmiş bir dürüstlük olduğunu deneyimlediğin bir yıl olabilir. Yalnızsan karşılaşmalar güzel şeylerin yapıldığı yerlerde çıkabilir: bir seramik atölyesinde, bir bahçede, dostlarının evindeki bir akşam yemeğinde.',
      career:
        'Mesleki açıdan yıl, yaratıcı ve danışmanlık içeren işlere arka rüzgâr gibi gelebilir; bir vaat olarak değil, bir hava olarak. Uzun zamandır içinde taşıdığın ve tasarımla, dille ya da insanlarla ilgili bir fikir varsa, onu ciddiye almanın zamanı olabilir. Asıl soru belki şu: Kendi değerini biliyor musun? Başkaları adına konuşurken gösterdiğin ustalığı, söz konusu kendi emeğin olduğunda da gösterebiliyor musun? Görünür olmaktan çekinsen de yaptığın işin altına imzanı atmak bu yıl sana yakışabilir.',
      family:
        'Arkadaş çevrende genellikle kavgaları yatıştıran, herkesi aynı masaya toplayan ses sensin. 2027’de bu rol hem güzel hem yorucu olabilir. Keçi ve Domuz ile kurduğun üçlü uyumu ilişkilerin için de bir imge olarak okuyabilirsin: Benzer hisseden yakınlar sana iyi gelir. Eski bir dostluğu tazelemek ya da unutulmaya yüz tutmuş bir aile geleneğini, örneğin bayram sabahı kahvaltısını veya bir oyun akşamını yeniden canlandırmak için uygun bir yıl olabilir.',
      wellbeing:
        'Ağaç ateşi beslediği için uyumlu bir yıl bile, her yerde havayı korumaya çalışırsan seni yorabilir. Geri çekilebileceğin köşeler senin için lüks değil. Sakin bir oda, birkaç saksı bitkisi, randevusuz bir sabah: Bu küçük adalar 2027’de çok şey taşıyabilir. Seni rahatsız eden bir şey olduğunda, uyumlu bir yılda da bunu söylemeye hakkın var.',
      tradition:
        'Tavşan, Keçi yılının geleneksel dostlarının başında gelir; Sān Hé üçlüsünün öteki iki üyesi olan Keçi ve Domuz bu yıl sana en yakın burçlar sayılır. Tai Sui ile bir gerilim tanımlanmadığından özel bir adete gerek görülmez, ama Yeni Yıl’da kırmızı giymek herkesin sevdiği bir gelenektir. Çin astrolojisinde şanslı sayıların 3, 4 ve 6, renklerin ise kırmızı, pembe, mor ve mavi olarak anılır.',
      mantra: '“Uyum, benim kendi sesimle başlar.”',
      question: 'Huzur bozulmasın diye en son hangi isteğini içinde tuttun ve onu bu yıl kime söylemek istersin?',
    },
    dragon: {
      relation: 'Dal ilişkisi yok · Ateş toprağı ısıtır',
      intro:
        'Klasik yer dalları öğretisinde Ejderha ile Keçi arasında sabit bir bağ yoktur; ne uyum ne çatışma. Popüler uyum listelerinde bu ikili çoğu zaman pek benzemeyen bir çift olarak geçer, ama 2027 için asıl ilginç olan element ilişkisidir. Ejderha toprağa aittir ve ateş toprağı besler. Ateş Keçisi yılı sana sıcaklık ve arkadan gelen bir destek verebilir; yalnız bunu, büyük sahnelere alışkın tarzına pek uymayan sessiz bir biçimde yapar. Belki yılın dersi tam da burada: Her güç etkili olmak için görünmek zorunda değildir.',
      love:
        'Ejderha büyük sever: parıltıyla, inançla, gösterişle. Keçi ise küçük şeyleri sorar: yatağa getirilen bir fincan Türk kahvesi, gün ortasında gelen bir “Nasılsın?” mesajı, hatırlanan bir tarih. 2027’de ilgini ayrıntılara çevirmek ilişkini derinleştirebilir. Zaman zaman yanlış anlaşıldığını hissediyorsan, gücünün karşındakine ürkütücü gelip gelmediğini kendine sorabilirsin. Henüz biriyle değilsen ilk anda göz kamaştırmayan ama kalıcı olan insanlara şans tanıyabilirsin. Gösterişli bir ilk buluşmadan çok, sohbetin kendiliğinden uzadığı sade bir çay bahçesi sana daha çok şey anlatabilir.',
      career:
        'İş hayatında hırsın ve karizman seni uzağa taşır. Keçi yılı ise bireysel başarılardan çok iş birliğiyle beslenir. Bu, sorumluluğu paylaşmak, başkalarının fikirlerinin büyümesine izin vermek ya da genç bir meslektaşa akıl hocalığı yapmak anlamına gelebilir. Ateş ile toprağın ilişkisi gerçekçi bir bakışa da uyar: Beş yıl sonra hâlâ ayakta duracak neyi inşa ediyorsun? Göz alıcı kestirmeler bu yıl ikinci bir bakışı hak edebilir. Bir toplantıda son sözü başkasına bırakmak da liderliğin sessiz bir biçimidir.',
      family:
        'Ailede ve arkadaş çevrende çoğu zaman her şeyin etrafında döndüğü merkez sensin. Keçi yılı bakışını kenarda duranlara çevirebilir: sessiz kardeşe, nadiren aranan arkadaşa, hiç itiraz etmeyen komşuya. Onlara alan açtığında çevren yalnızca büyümez, derinleşir de. Zayıf düştüğün bir anda seni kimin desteklediği sorusu da 2027’de sorulmaya değer. Hep güçlü görünen birinin de omuz aramaya hakkı vardır; bunu yüksek sesle söylemek, yakınlarına sana yaklaşmanın bir yolunu gösterebilir.',
      wellbeing:
        'Ejderha çoğu zaman taşıyabildiği için fazlasını sırtlanır. 2027’de iyi hissetmek, kendini günün temposuna uydurmak yerine günü kendi temponla kurmak olabilir. Bilerek boş bırakılmış bir pazar, seyircisiz bir hobi ya da alarmsız bir sabah senin için küçük birer başkaldırıdır. Toprak gibi sen de ancak dinlendiğinde yeniden verimli olabilirsin.',
      tradition:
        'Gelenek 2027’de Ejderha için Tai Sui ile ilgili bir gerilim tanımlamaz; Yeni Yıl’da kapıya kırmızı süsler asmak ise herkesin paylaşabileceği bir adettir. Keçi yılının dostları sayılan At, Tavşan ve Domuz ile kurulan ortaklıklar, eski yorumlarda bu yıl için hoş karşılanır. Çin astrolojisi Ejderha’ya şans getiren sayılar olarak 1, 6 ve 7’yi, renkler olarak da altın, gümüş ve griyi verir.',
      mantra: '“Gücüm sessiz de olabilir.”',
      question: 'En son ne zaman, kimsenin görmesine gerek olmadan iyi hissettiren bir şey yaptın?',
    },
    snake: {
      relation: 'Yaz ateşi grubu (Yılan, At, Keçi) · Ateş üstüne ateş',
      intro:
        'Çin takvim öğretisinde Yılan, At ve Keçi yaz mevsimine ve güney yönüne aittir. Üçü birlikte ateşin yön birleşimini (巳午未) oluşturur. Senin burcun zaten bir ateş burcu ve 2027’de ateş bir de gök sapında, Dīng olarak duruyor. Bu, bir arada epey sıcaklık demek. Yıl sana tanıdık, neredeyse kendi sahanda oynuyormuşsun gibi gelebilir. Tam da bu yüzden yoğunluğun ne zaman aşırı ısınmaya dönüştüğünü izlemek değerli olabilir. Bir alev, etrafında biraz hava kaldığında en güzel yanar; bu imge yılın sana sorduğu soruyu iyi özetler.',
      love:
        'Çekiciliğin sessiz ama güçlüdür. Ateş Keçisi yılında duygular alışık olduğundan daha doğrudan yüzeye çıkabilir. Yılan açılmadan önce uzun süre gözlemler; bu yıl seni güveni yalnızca sınamaya değil, armağan etmeye de çağırıyor. Kıskançlık ya da içe kapanma, çoğu zaman dile getirilmemiş bir ihtiyacın işaretidir. Uzun süreli bir ilişkide güzelliğin merkezde olduğu ortak bir uğraş, bir evi yeniden düzenlemek, bir yolculuk planlamak ya da balkonda küçük bir bahçe kurmak, yakınlığı besleyebilir.',
      career:
        'İşte gücün strateji ve derinlikte. Çevrende coşku yükseldiğinde planın gerçekten ayakta durup durmadığını soran çoğu zaman sensin. Bu rol 2027’de değerli, yeter ki sürekli bir kuşkuculuğa dönüşmesin. Ateş imgesi tutkuyla verilen kararları da hatırlatır: Gerçekten ne istiyorsun, ne yalnızca o an parlıyor? Önemli bir adımdan önce kısa bir bekleme süresi koymak senin doğana zaten uygun. Sezgilerini ekiple paylaştığında sessiz analizlerin bu yıl daha çok takdir görebilir.',
      family:
        'Dostlukların az ama derindir. Yaz ateşi grubunun yılında At ve Keçi burcundan insanlar gelenekte sana özellikle yakın sayılır. Bunu bir kural gibi değil, seni güldüren ve kabuğundan çıkaran insanlara dikkat etmek için bir hatırlatma gibi al. Belki 2027, ailene uzun zamandır içinde tuttuğun bir şeyi açmak ya da eski bir kırgınlığı nihayet bırakmak için iyi bir yıldır. Sırrını paylaştığın kişinin ona özenle sahip çıkması, güvenin de büyüyebileceğini sana gösterebilir.',
      wellbeing:
        'Çok ateşin olduğu yerde serinliğe ihtiyaç vardır: su, gölge, sessizlik. 2027 için bunu bilinçli olarak serin karşı kutuplar aramak diye okuyabilirsin; yüzmek, deniz kenarında akşam yürüyüşleri ya da amaçsız sohbetler gibi. Her közü canlı tutmak zorunda değilsin. Geri çekilmek senin için bir geri adım değil, güç toplamanın kendine özgü yolu.',
      tradition:
        'Yılan, At ve Keçi ile aynı yaz ateşi grubunda durduğu için gelenekte 2027’nin dostları arasında anılır. Tai Sui ile bir çatışma ya da zarar söz konusu olmadığından özel bir saygı ritüeli beklenmez; Yeni Yıl’da kırmızı fenerlerle süslenen sokaklar yine de herkesi kutlamaya çağırır. Çin astrolojisinde Yılan’ın şanslı sayıları geleneksel olarak 2, 8 ve 9; şanslı renkleri ise siyah, kırmızı ve sarıdır.',
      mantra: '“Sıcaklığa izin veririm, ama kendimi yakmam.”',
      question: 'Hayatındaki hangi ateş 2027’de biraz daha kısık yanabilir ki başka bir şeye yer açılsın?',
    },
    horse: {
      relation: 'Altılı uyum (Liù Hé) · Keçi’nin gizli dostu',
      intro:
        'Çin geleneğinde At ile Keçi bir çift sayılır: Aralarında altılı uyumlardan biri olan Liù Hé (午未合) bulunur. Bu, iki hayvan arasında kurulabilecek en yakın bağdır; Keçi’nin “gizli dostu” da bu yüzden At’tır. Üstelik 2026 senin kendi yılındı, Ateş Atı yılı. 6 Şubat 2027’de bayrağı çemberdeki eşine devrediyorsun. Burcunun sahnenin ortasında durduğu bir yıldan sonra Keçi yılı uzun bir nefes verişi gibi hissettirebilir: dörtnala koşmaktan çok, bir yere yerleşmek.',
      love:
        'Aşkta At ile Keçi arasındaki uyum gelenekte özellikle olumlu sayılır. Bunu bir söz değil, bir davet olarak al. At özgürlüğe ihtiyaç duyar, Keçi ise sığınılacak bir yuvayı simgeler; 2027 ikisinin bir arada olabileceğini gösterebilir. Bir ev, paylaşılan bir sabah rutini ya da verilmiş bir söz, eskisinden daha anlamlı gelebilir. Yalnızsan sakin ve kendiliğinden akan karşılaşmalara dikkat et. Her ateşin ısıtmak için harlı yanması gerekmez.',
      career:
        'İş hayatında yıl, birlikte çalışmanın kolay aktığı müttefikleri sana gösterebilir. Bunu, At yılında başlattığın işleri sağlam bir biçime kavuşturmak için kullanabilirsin: 2026’da filizlenen şey artık kök salabilir. Hareketli bir yılın ardından durup bir değerlendirme yapmak akıllıca olabilir. Hız nerede işe yaradı, nerede senden bir şey götürdü? Daha sakin bir ritim durmak anlamına gelmez; yarım kalmış projeleri bitirmek de bir ilerleme biçimidir. Yeni bir şey öğrenmek istiyorsan, aceleye gelmeyen bir kurs ya da bir ustanın yanında geçen birkaç ay bu yılın temposuna iyi uyar.',
      family:
        '2026’da ailende ve dostların arasında belki çok ilgi gördün ya da çok ilgiye ihtiyaç duydun. Keçi yılında bakış tersine dönebilir: Kendi yılında sana kim eşlik etti ve kime bir şey geri vermek istiyorsun? Bir teşekkür, birlikte bir gezi ya da sadece zaman çok şey ifade edebilir. At hızla yola devam etmeyi sever; koşturma içinde ihmal edilen bağları yeniden sulamak bu yıl iyi gelebilir. Haftalık bir akşam yemeği gibi küçük ortak alışkanlıklar dostlukları ayakta tutar.',
      wellbeing:
        'Halk inancında çoğu zaman huzursuz geçtiği söylenen kendi yılından sonra dinlenmeye öncelik verebilirsin. Güzelliği ve rahatlığı seven Keçi yılı uzun akşam yemeklerine, hedefsiz doğa yürüyüşlerine, hayvanlarla ya da müzikle geçen saatlere çok yakışır. Belki dinginliğin hayattan bir mola değil, hayatın bir parçası olduğunu fark edersin. Düzenli olarak geri döndüğün bir doğa köşesi sana çapa olabilir.',
      tradition:
        'Keçi’nin gizli dostu olarak At, 2027’de geleneğin en çok güvendiği müttefiklerden biri sayılır; Yılan ile birlikte yaz ateşi grubunu da tamamlar. Kendi yılını geride bıraktığın için Tai Sui’ye özel bir saygı adetine gerek görülmez; geçen yıl taşıdığın kırmızıyı bir teşekkürle kenara koymak ise hoş bir kapanış olabilir. Çin astrolojisinde At’ın şanslı sayıları geleneksel olarak 2, 3 ve 7, şanslı renkleri ise sarı ve yeşil olarak bilinir.',
      mantra: '“Yavaşlamak, durmak değildir.”',
      question: 'At yılından kalan neyi 2027’de hemen bir sonrakine koşmak yerine özenle büyütmek istersin?',
    },
    goat: {
      relation: 'Kendi yılı (Běnmìngnián) · Tai Sui ile karşılaşma',
      intro:
        '2027 senin yılın: Çincede Běnmìngnián (本命年), yani insanın kendi burcunun geri döndüğü yıl. Tahmin edilenin aksine bu yıl gelenekte şanslı değil, Tai Sui ile karşılaşılan (值太岁) bir yıl olarak görülür. Kastedilen, dikkatin artması gereken bir dönemdir: Normalde arka planda kalan konular öne çıkar. 1967 doğumlular için durum daha da özel; Ateş Keçisi tam altmış yıl sonra geri dönüyor ve böylece eksiksiz bir döngü tamamlanıyor. Yıl seni sınamaktan çok, kendi merkezine dönmeye çağıran bir ayna gibi okunabilir.',
      love:
        'Aşkta kendi yılın bakışını içe çevirebilir. Keçi burcundan biri ruh hâllerini anında sezer ve çevresine özenle bakar. 2027, aynı inceliği kendi ihtiyaçlarına da göstermeye çağırıyor. Kendini güvende hissetmek için neye ihtiyacın var ve bunu söyleyebiliyor musun? Bir ilişkide beklentiler üzerine dürüst bir konuşma, ikinizin de omzundaki yükü hafifletebilir. Yalnızsan acele etmene gerek yok: Bu yıl bir vitrinden çok bir aynaya benziyor. Kendinle iyi geçinmeyi öğrendiğin bir dönem, sonraki karşılaşmalara daha sağlam bir zemin hazırlar.',
      career:
        'İş hayatında uzun süredir var olan temalar görünür hâle gelebilir: yeteneklerinin altında kalmak, fazla yük ya da daha yaratıcı bir işe duyduğun özlem. Her şeyi aynı anda değiştirmek yerine tek bir alana bilinçli olarak eğilmek yardımcı olabilir. Yılın ateşi senin toprağını besler ve kendi fikirlerin için sana cesaret verebilir. Başkalarına karşı cömertsin; kendi yılında bu cömertliğin seni de kapsayıp kapsamadığını sormaya değer. Emeğinin takdir edilmesini istemek bencillik değildir.',
      family:
        'Kendi yılında aile özellikle önemli hâle gelebilir; bazen bir dayanak, bazen eski kalıpların aynası olarak. Önceki Keçi yıllarının, 2015’in, 2003’ün, 1991’in ya da 1979’un anıları canlanabilir. O zamandan bu yana ne değişti? Hep senin verdiğin değil, karşılıklı beslenen dostluklar 2027’de ilgini hak ediyor. Eski bir adete göre Běnmìngnián’da yakınlar birbirine kırmızı bir şey hediye eder; seni sevenlerin seni şımartmasına izin vermek de güzel olabilir.',
      wellbeing:
        'Běnmìngnián gelenekte kendine nazik davranmakla ilgilidir. Bu, çok somut bir şey olabilir: daha az söz vermek, daha çok dinlenmek, kendini rahat ve güvende hissettiğin yerlerde vakit geçirmek. İnce sezgin bir armağandır; onun da dinlenebileceği bir yere ihtiyacı var. Sevdiğin bir şarkıyı açıp pencerenin önünde bir çay içmek ya da öğleden sonra kısa bir şekerleme, kendi yılında küçük ama anlamlı bir özen olabilir.',
      tradition:
        'Kendi yılında kırmızı giymek Keçi için en bilinen adettir: Çoğu zaman bir aile büyüğünün hediye ettiği kırmızı bir bileklik, atkı ya da çorap yıl boyunca taşınır. Bazıları ayrıca yılın başında bir tapınağa gidip Tai Sui’ye saygısını sunar; bu bir güvence değil, yaşatılan bir gelenektir. Yılın dostları Tavşan, Domuz ve At’tır. Çin astrolojisinde senin için şanslı sayılar 2 ve 7, şanslı renkler kahverengi, kırmızı ve mor olarak verilir.',
      mantra: '“Kendime dönüyor ve yeniden başlıyorum.”',
      question: 'Önündeki on iki yıllık döngüye neyi yanında götürmek, neyi bu döngüde bırakmak istersin?',
    },
    monkey: {
      relation: 'Çemberde komşu · Ateş metali biçimlendirir',
      intro:
        'Zodyak çemberinde Maymun hemen Keçi’nin ardından gelir, ama ikisi arasında klasik bir uyum ya da çatışma tanımlanmaz. Gerilim elementte saklı: Maymun metale aittir, ateş ise metali eritir ve biçimlendirir. Bu yüzden Ateş Keçisi yılında kendini her zamankinden daha çok zorlanmış hissedebilirsin. Ama demirci ocağında ham metali bir alete dönüştüren de aynı ateştir. 2027, dağınık yeteneklerinin daha net bir biçim kazandığı bir yıl olabilir. Baskıyı bir ceza gibi değil, bir atölye gibi düşünmek bu yılın havasına daha çok uyar.',
      love:
        'Aşka nükte, merak ve hareket getirirsin. Keçi ise süreklilik ve duygusal derinlik ister. 2027’de mizahın sana yakınlıktan kaçmak için nerede yardım ettiğini daha net görebilirsin. Espri yapmak zorunda olmadığın bir konuşma, bir ilişkiyi en parlak sürprizden daha çok değiştirebilir. Bekârsan, seni eğlenceli olduğun için değil, kırılgan yanını gördüğü için seven insanlarla tanışmak ilginç bir deneyim olabilir. Bir ilişkin varsa, partnerinin anlattığı bir derdi hemen çözmeye ya da hafife almaya çalışmadan sonuna kadar dinlemek, Keçi yılında güçlü bir sevgi dili olabilir.',
      career:
        'İş hayatında hızlı, yaratıcı ve çok yönlüsün. Dışarıdan gelen baskı, yeni beklentiler, daha sıkı kurallar ya da eleştirel geri bildirimler, ateş yılında bir sıcaklık dalgası gibi hissettirebilir. Buna karşı direnmek yerine, o sırada hangi becerinin bilendiğini sorabilirsin. Maymun zekice kestirmeleri sever; Keçi yılı ise güvenilir olmanın çoğu zaman kurnazlıktan daha uzağa taşıdığını hatırlatır. Sade ve dürüst bir çalışma planı hayal gücünün eksikliği değildir.',
      family:
        'Arkadaşlarınla dışarıda olmayı seversin ve çevren genellikle geniş ve renklidir. Keçi yılında yeni bağlar toplamak yerine birkaçını derinleştirmek iyi gelebilir. Ailede gerginlikleri mizahla dağıtan kişi belki sensin. Bir esprinin, aslında vakti gelmiş ciddi bir konuşmanın yerini tutup tutmadığına dikkat edebilirsin. 2027’de doğru zamanda söylenmiş dürüst bir söz, en iyi espriden daha çok yakınlık kurabilir. Uzun süredir aramadığın bir kuzeni ya da eski bir okul arkadaşını hatırlamak da bu yılın yumuşak havasına yakışır.',
      wellbeing:
        'Ateşte fazla kalan metal esnekliğini yitirir. Bu yıl tepki vermek zorunda olmadığın anlar yarat: telefonsuz saatler, kazananı olmayan oyunlar, açık havada hareket. Zihnin, odadaki en zeki kişi olmak zorunda olmadığında dinlenir. Can sıkıntısına da yer aç; en iyi fikirlerin çoğu zaman plansız, seyircisiz boş saatlerde doğar.',
      tradition:
        'Maymun’un Keçi ile bir dal ilişkisi olmadığı için gelenek 2027’de ona Tai Sui adına bir ritüel önermez. Yeni Yıl’da evini kırmızı fenerlerle süslemek gibi herkesin paylaştığı adetlere katılmak ise sana da keyif verebilir. Keçi yılının dostları sayılan Tavşan, Domuz ve At ile ortak işlerin de eski yorumlarda olumlu karşılandığı anlatılır. Çin astrolojisinde senin için şanslı sayılan rakamlar 4 ve 9, renkler ise beyaz, mavi ve altın olarak geçer.',
      mantra: '“Beni zorlayan, bana biçim verir.”',
      question: 'Pek çok yeteneğinden hangisi, 2027’de onu bir kenara bırakmadan gerçekten derinleştirmeyi hak ediyor?',
    },
    rooster: {
      relation: 'Dal ilişkisi yok · Yin ateş yin metali ısıtır',
      intro:
        'Yer dalları öğretisinde Horoz ile Keçi arasında doğrudan bir bağ yoktur. Elementlere bakınca ise 2027’de yin ateşi senin yin metalinle buluşur: patlamayan ama sönmeyen, ince ve istikrarlı bir sıcaklık. Bunu, bir gümüş parçasını yavaş yavaş ısıtan bir mum alevi gibi düşünebilirsin. Her şeyi kontrol altında tutmayı sevdiğin için bu yıl sana bir dinginlik alıştırması gibi gelebilir. Bir şeyin parlaması için her pürüzün cilalanması gerekmez.',
      love:
        'Horoz sevgisini çoğu zaman iyileştirerek gösterir: tavsiyeler, düzen, eleştirel bir göz. Keçi yılında sevgiyi daha çok kabul etmek olarak anlamak değerli olabilir. Karşındakinin tam da kusurlu olduğu için sevdiğin yanı ne? “Ama” ile bitmeyen bir iltifat 2027’de çok şey değiştirebilir. Yalnızsan içindeki kontrol listesine bir göz at. Belki sana uygun kişi o listede hiç yazmıyor. Bir ilişkin varsa, birlikte plansız bir hafta sonuna çıkmak ve her ayrıntıyı önceden bilmemeye razı olmak sana sürpriz bir yakınlık armağan edebilir.',
      career:
        'İş hayatında titiz, kesin ve güvenilirsin. 2027’de daha fazla esneklik, doğaçlama ya da ruh hâllerine özen beklenirse bu seni sinirlendirebilir. Öte yandan yumuşak bir yılda dikkatin ve kesinliğin, onu nazikçe ortaya koyduğunda daha da değerli hâle gelir. Bir ekip arkadaşının taslağını düzeltmeden önce neyi iyi yaptığını söylemek, iş birliğine beklenmedik bir sıcaklık katabilir. Yılın sorusu şu olabilir: Takvimine bir amaca hizmet etmeyen, yalnızca güzel olan bir şeyi de yazıyor musun?',
      family:
        'Ailede çoğu zaman işleyişin, randevuların ve düzenin sorumluluğunu sen üstlenirsin. Bu değerli, ama bazen başkalarının kendini vesayet altında hissetmesine yol açabilir. Keçi yılı ara sıra dizginleri bırakmaya ve bir şey senin planladığından farklı yapıldığında ne olduğunu izlemeye çağırıyor. Yaratıcı, alışılmışın dışında yaşayan dostlar 2027’de seni gevşetebilir; belki gündelik hayatta pek yer bulamayan oyunbaz bir yanını keşfedersin. Arkadaşlarının dağınık ama sıcak buluşmalarına katılmak, düzenin her zaman sende olmak zorunda olmadığını gösterebilir.',
      wellbeing:
        'Yavaş biriken baskı çoğu zaman geç fark edilir. 2027’de küçük şeylerin seni her zamankinden çok sinirlendirdiği anlara, gerginliğin bu sessiz işaretlerine dikkat edebilirsin. Yalnızca sana ait bir sabah ritüeli, güne savaş modunda başlamamana yardım edebilir. Güzellik de dengeler: sebepsiz bir demet çiçek, bir konser, işe ayrılmamış bir masa. Keçi yılı, duyularla geçen zamanın kayıp olmadığını hatırlatır.',
      tradition:
        'Horoz için gelenek 2027’de ne bir çatışma ne de bir zarar tanımlar; bu yüzden Tai Sui’ye özel bir saygı ziyareti beklenmez. Yeni Yıl’ın kırmızı süsleri ise herkes gibi senin de katılabileceğin neşeli bir adet olarak kalır; yılın dostları sayılan Yılan ve At ile yakınlık da eski yorumlarda iyi karşılanır. Çin astrolojisi Horoz’un şanslı sayılarını geleneksel olarak 5, 7 ve 8, şanslı renklerini ise altın, kahverengi ve sarı olarak sıralar.',
      mantra: '“Bazen yeterince iyi, tam olarak doğrudur.”',
      question: '2027’de mükemmel olmayan ama yine de iyi olan neyi bırakabilirsin?',
    },
    dog: {
      relation: 'Ceza (Xíng) ve kırılma (Pò) · Ateş toprağı besler',
      intro:
        'Klasik öğretide Köpek ile Keçi arasında çifte bir gerilim vardır. İkisi, Öküz ile birlikte ceza grubuna (丑未戌) aittir; gelenek bu cezayı “gücün cezası” (恃势之刑) diye anar. Buna bir de kırılma (Pò, 戌未破) eklenir. Sert terimlerin ardında yalın bir tema durur: görev, sadakat ve eksik kalan takdir. 2027 seni, çok verip az aldığın yerlere daha yakından bakmaya ve bunu gerçekten isteyip istemediğini sormaya davet edebilir. Köpek toprağa aittir ve yılın ateşi bu toprağı besler.',
      love:
        'Sadık ve koruyucusun. Tam da bu yüzden Keçi yılında sevgi verdiğin ölçüde geri gelmediğinde kırılabilirsin. İçinden sessizce bir kırgınlık listesi tutmak yerine açık bir söz işe yarayabilir: Somut olarak ne istiyorsun? Belki bu sırada karşındakinin sevgiyi yalnızca başka türlü ifade ettiğini fark edersin. Yalnızsan, şefkatine karşılık verenleri mi yoksa ona yalnızca ihtiyaç duyanları mı kendine çektiğini sorabilirsin. Güveninin yavaş kazanılması bir kusur değil; Keçi yılı da acele etmeyen yakınlaşmaları sever.',
      career:
        'İş hayatında adalet ve kalite için çaba gösterirsin. 2027’de haksız bulduğun kararlar alınırsa adalet duygun güçlü biçimde harekete geçebilir. Yılın sanatı, her çatışmada kendini tüketmeden duruşunu gösterebilmekte. Savaşlarını seç. Ekipte üstlendiğin görevleri ve verilen sözleri yazıya dökmek de yardımcı olabilir; güvensizlikten değil, sadakatin netlik üzerinde durabilmesi için. Emeğinin görülmesini istemek senin hakkın. Bir haksızlık karşısında önce bir gece beklemek, sözlerinin daha net ve daha sakin ulaşmasına yardım edebilir.',
      family:
        'Ailen ve dostların senin için kutsaldır. Bu yüzden 2027’de kendini seçmediğin bir rolde bulmak acıtabilir: arabulucu, koruyucu ya da kurtarıcı olarak. Öküz, Keçi ve Köpek arasındaki eski ceza öğretisini, sadakati kendinden vazgeçmekle karıştırmamak için bir işaret olarak okuyabilirsin. Seni gerçekten sevenler bir “hayır”ı da anlar. Belki bu yıl, yakınlarınla herkesin taşıyabileceği yeni anlaşmalar bulmanın zamanıdır. Görev paylaşımını bir aile sofrasında açıkça konuşmak bile yükü hafifletebilir.',
      wellbeing:
        'Sürekli nöbet tutan biri zor dinlenir. 2027’de kimseden sorumlu olmadığın bilinçli zamanlara izin ver. Uzun yürüyüşler, hiçbir şey kanıtlaman gerekmeyen eski dostlarla bir akşam ya da haber okumadığın bir gün, taşınmanın nasıl bir his olduğunu sana hatırlatabilir. Kendine karşı adil olmak da buna dahil: başkalarına bu kadar doğal biçimde gösterdiğin hoşgörüyü kendinden esirgememek.',
      tradition:
        'Ceza ve kırılma ilişkisi nedeniyle Köpek, 2027’de Tai Sui’ye saygı göstermesi önerilen burçlar arasında anılır. Gelenekte bazı insanlar bu amaçla yılın başında bir tapınağı ziyaret eder, bazıları da yanında kırmızı bir eşya ya da küçük bir muska taşır; bunlar bir vaat değil, kuşaktan kuşağa aktarılan adetlerdir. Çin astrolojisinde Köpek’in şanslı sayıları 3, 4 ve 9; renkleri kırmızı, yeşil ve mordur.',
      mantra: '“Görevden değil, sevgiden veriyorum.”',
      question: 'Aslında kendine verebileceğin hangi teşekkürü, hangi takdiri hâlâ başka birinden bekliyorsun?',
    },
    pig: {
      relation: 'Üçlü uyum (Sān Hé) · Su ile ateş arasında',
      intro:
        'Domuz, Tavşan ve Keçi Çin geleneğinde ağaç uyumunun üçgenini (Sān Hé, 亥卯未) kurar. Bu üçgeni Domuz açar, Keçi kapatır. Yani Keçi yılıyla aranda bir tür akrabalık bağı var. Elementlerde ise ilginç bir sürtünme dikkat çeker: Domuz suya, yıl ise ateşe aittir. Uyumla gerilimin aynı anda bulunması, 2027’yi yakınlık ile sınır arasındaki dengeyi yeniden kurduğun bir yıla dönüştürebilir. Su ile ateş birbirini yok etmek zorunda değil; doğru mesafede kalan su, ateşin sıcaklığıyla ısınır ve yumuşar.',
      love:
        'Sıcak kalpli ve cömertsin; hayatın tadını biriyle paylaşarak çıkarmayı seversin. Keçi yılı keyif ve rahatlık sevgini paylaşır, bu yüzden 2027’de aşk duyusal ve sıcak bir renge bürünebilir. Öte yandan su ile ateş imgesi, iki insanın farklı sıcaklıklarda olabileceğini hatırlatır. Uyumu korumak için kendini sürekli karşındakine uyduruyorsan, kendi ritmine hâlâ yer kalıp kalmadığını sorabilirsin. Bekârsan bağlar, birlikte yemek yenen, gülünen ya da kutlama yapılan yerlerde kurulabilir.',
      career:
        'İş hayatında yıl, ekip çalışması, misafirperverlik, bakım işleri ya da yaratıcı projeler için hoş bir ortam yaratabilir. İyi niyetin büyük bir değer, ama üzerinde anlaşılandan fazlasını üstlenmene de yol açabilir. Kimseyi kırmamak için her ricaya evet demek yerine, önce elindeki işleri tamamlamaya hakkın olduğunu hatırla. Başkalarının büyük vaatlerini sakin kafayla tartmak sana zaman kazandırır. Katkını görünür kılmak da nezaketin bir parçası olabilir. Sıcak bir ekip havası kurmak senin doğal yeteneğin; bunun da bir emek olduğunu unutma.',
      family:
        'Misafirperverlik en güzel yanlarından biri. 2027’de evin aile ve dostlar için bir buluşma noktasına dönüşebilir; bu da Keçi yılının sıcak, kalabalık sofralara yatkın havasına çok uyar. Yalnızca verme ile almanın dengede kalmasına dikkat et. Tavşan ve Keçi ile kurduğun uyum, bu burçlardan insanların sana özellikle yakın gelmesinde de kendini gösterebilir. Bunu bir kural değil, dostça bir düşünce olarak al: Asıl önemli olan sana kimin iyi geldiği.',
      wellbeing:
        'Su ateşi söndürebilir ya da onunla ısınabilir. 2027’de iyi hissetmek için bu imge, seni neyin ısıttığını ve neyin tükettiğini bilinçli olarak seçmek anlamına gelebilir. Keyif senin için bir güç kaynağı; dengeyi belki su kenarında bir yürüyüşte ya da kimsenin planlamadığı sessiz saatlerde bulursun. İyi bir kitapla geçen yalnız bir akşam, dolu bir ev kadar besleyici olabilir.',
      tradition:
        'Domuz, Sān Hé üçlüsünü açan burç olarak 2027’de Keçi yılının geleneksel dostlarından sayılır; Tavşan ve Keçi bu yıl ona en yakın düşen iki burçtur. Tai Sui ile bir gerilim tanımlanmaz, bu yüzden özel bir saygı ritüeli de gerekmez. Çin astrolojisinde senin şanslı sayıların geleneksel olarak 2, 5 ve 8; uğurlu renklerin ise sarı, gri ve kahverengi kabul edilir.',
      mantra: '“Hem keyif alabilir hem de sınır koyabilirim.”',
      question: '2027’de hangi daveti kabul etmek, hangisini nazikçe geri çevirmek istersin?',
    },
  },
}
