/**
 * Yaşam yolu sayısı hesaplama, Turkish (/tr/yasam-yolu-sayisi-hesaplama/). Written for the
 * Turkish market from the German page, addressed with "sen"; card names as in the site's deck.
 */
import type { LifePathContent } from '../content'

export const tr: LifePathContent = {
  numberName: 'Yaşam yolu sayısı {n}',
  colon: ': ',
  heading: 'Yaşam yolu sayısı {n} anlamı',
  anchor: 'yasam-yolu-sayisi',
  keywordsLabel: 'Yaşam yolu sayısı {n} için anahtar kelimeler',
  ids: {
    how: 'nasil-hesaplanir',
    overview: 'genel-bakis',
    numbers: '1-9-yasam-yolu-sayilari',
    masters: 'usta-sayilar',
    difference: 'yasam-yolu-ve-kader-sayisi',
    limits: 'numerolojinin-sinirlari',
    tarot: 'tarot-ve-sayilar',
  },
  texts: [
    {
      number: 1,
      name: 'Başlangıç ve bağımsızlık',
      keywords: ['Cesaret', 'İrade', 'Yeni başlangıç'],
      essence:
        '1, başlangıcın sayısıdır. Yaşam yolu sayısı 1 olan biri olarak kendi yolunu ararsın ve kalabalığın peşinden gitmekte zorlanırsın. Bu sayıyı taşıyan pek çok kişi, denenmiş bir yol daha rahat olsa bile kararlarını kendisi vermek istediğini erken yaşta fark eder. Numeroloji 1’i irade gücü, cesaret ve bir şeyi harekete geçirme dürtüsüyle ilişkilendirir.',
      strengths:
        'Başkaları hâlâ tartarken sen karar verebilirsin. İzin beklemeden sorumluluk alır, projelere ilk ivmeyi kazandırırsın. Aksilikleri çoğu zaman bir sonraki denemede başka türlü yapmak için bir itki olarak görürsün.',
      shadows:
        'Bağımsızlığın öbür yüzü sabırsızlıktır. Yardım kabul etmek sana zayıflık gibi gelebilir; farklı düşünen biri de hemen önünü kesen bir engel gibi görünür. Bazen tek başına yürümenin ardında birine muhtaç olma korkusu da saklıdır.',
      love:
        'İlişkide kendi planlarına yer açan ve kendi kişiliği güçlü olan bir partner ararsın. Yakınlık senin için sürekli uzlaşmaktan çok ortak hedeflerle doğar. Öğrenme alanın: çözümü bildiğini düşünmeden önce dinlemek.',
      work:
        'Serbest çalışmak, girişimcilik, yöneticilik ya da sıfırdan bir şey kurabileceğin görevler 1’e yakındır. Hareket alanı tanımayan katı hiyerarşiler ise enerjini tüketir.',
      question: 'Bir yol arkadaşının sana iyi geleceği hangi konuda hâlâ tek başına yürüyorsun?',
    },
    {
      number: 2,
      name: 'Bağ ve incelik',
      keywords: ['Empati', 'Denge', 'İş birliği'],
      essence:
        '2, çifti, diyaloğu ve iki kutup arasındaki dengeyi temsil eder. Yaşam yolu sayısı 2 ise ruh hâllerini kimse dile getirmeden sezersin ve bir grubun o an neye ihtiyaç duyduğunu hissedersin. Çoğu zaman arka planda kalırsın; ama orada şaşırtıcı bir etkin vardır, çünkü insanlar sana güvenir ve yanında duyulduklarını hissederler.',
      strengths:
        'İncelik, sabır ve diplomatik beceri. Arabuluculuk yapabilir, zıtlıkları bir araya getirebilir ve başkalarının gözünden kaçan ayrıntıları görebilirsin. İş birliği senin için bir yükümlülük değil, bütün bir ekibi taşıyan bir yetenektir.',
      shadows:
        'Uyuma değer verdiğin için öfkeni kolayca yutarsın ve hayır demek istediğin yerde evet dersin. Eleştiri seni derinden yaralar; kendi ihtiyaçların da yorgunluk onları geri getirene kadar arka plana itilir.',
      love:
        '2 için ortaklık, hayatın merkezindeki konulardan biridir. Çok ilgi gösterirsin ve karşılığında güvenilirlik ve şefkat beklersin. Çatışmaları ilişki için bir tehlike değil, gerçek yakınlığın bir parçası olarak görebildiğinde büyürsün.',
      work:
        'Danışmanlık, bakım ve refakat, ekip çalışması, asistanlık, arabuluculuk ya da müzik: Uyumun önemli olduğu her yerde gücün ortaya çıkar. Dirsek çürütmenin hâkim olduğu ortamlar ise sana çok enerji kaybettirir ve bunu çoğu zaman geç fark edersin.',
      question: 'Huzuru bozmamak için hangi “hayır”ı erteliyorsun?',
    },
    {
      number: 3,
      name: 'İfade ve yaşam sevinci',
      keywords: ['Yaratıcılık', 'Dil', 'Hafiflik'],
      essence:
        '3, ifadenin sayısıdır. Yaşam yolu sayısı 3 olan biri olarak içinde olup biteni paylaşmak istersin: sözcüklerle, resimlerle, müzikle ya da mutfak masasındaki bir sohbetle. Girdiğin ortama hafiflik katarsın ve başkalarını üzen şeylere çoğu zaman esprili bir açıdan bakmayı başarırsın.',
      strengths:
        'Yaratıcılık, dil duygusu ve coşku. İnsanları bir fikrin etrafında toplayabilir, kendinden ödün vermeden yeni bağlantılar kurabilirsin. İyimserlik senin için bir poz değil, bir duruştur.',
      shadows:
        '3 kolayca dağılır: fikir çok, bitirilen iş az. İşler ağırlaştığında bir şakayla dikkati başka yere çeker ya da bir sonraki konuya geçersin. Alkışa bağımlı hâle gelmek de bir tuzağa dönüşebilir.',
      love:
        'Kolay âşık olur, sevgini açıkça gösterirsin. Bir ilişki senin için gülündüğünde, konuşulduğunda ve birlikte yeni deneyimler paylaşıldığında çiçek açar. Zorlayıcı olan, rutin dönemler ve yalnızca güzel anlardan değil, kırılganlıktan da söz etme cesaretidir.',
      work:
        'Yazmak, tasarım, öğretmenlik, pazarlama, sahne ya da yoğun insan teması gerektiren her iş 3’e uyar. Fikirlerini sonuna kadar götürmene yardım eden bir çerçeve sana iyi gelir; örneğin sabit teslim tarihleri ya da gidişatı soran bir çalışma arkadaşı.',
      question: 'Yarım kalan hangi projen bu kez tamamlanmayı hak ediyor?',
    },
    {
      number: 4,
      name: 'Yapı ve süreklilik',
      keywords: ['Güvenilirlik', 'Düzen', 'Dayanıklılık'],
      essence:
        '4, bir temelin dört köşesini hatırlatır. Yaşam yolu sayısı 4 ile kalıcı bir şey inşa etmek istersin. Net süreçlere, tutulan sözlere ve elle tutulur sonuçlara değer verirsin. Başkaları hayal kurarken sen bir sonraki somut adımı sorarsın ve sonra o adımı gerçekten atarsın.',
      strengths:
        'Sebat, düzen ve titizlik. İlk heves geçtiğinde de dayanırsın; herkesin güvenebileceği kişi sensin. Karmaşık olanı yapılabilir parçalara ayırırsın.',
      shadows:
        'Güvenlik ihtiyacı katılığa dönüşebilir. Değişim sende meraktan çok direnç uyandırır ve kendinden beklentin kolayca mükemmeliyetçiliğe kayar. O zaman molalar kaybedilmiş zaman gibi gelir.',
      love:
        'Sevgini eylemlerle gösterirsin: yanında olmak, işleri halletmek, bir yuva kurmak. Sadakat ve bağlılık senin için önemlidir. Öğrenme alanın, duygularını da sözcüklere dökmek ve her şeyin planlı olması gerekmeden kendiliğindenliğe izin vermektir.',
      work:
        'Zanaat, teknik, idari işler, finans, inşaat, lojistik ya da kalite güvencesi 4’e karşılık gelir. Özenin takdir edildiği, sonuçların görünür olduğu ve kimsenin senden sürekli doğaçlama yapmanı beklemediği yerlerde çiçek açarsın.',
      question: 'Kendine koyduğun hangi kural bugün artık işine yaramıyor?',
    },
    {
      number: 5,
      name: 'Özgürlük ve değişim',
      keywords: ['Merak', 'Hareket', 'Macera'],
      essence:
        '5, 1’den 9’a kadar olan sayıların ortasında durur ve hareketin sayısı kabul edilir. Yaşam yolu sayısı 5 ise henüz tanımadığın her şeyi merak edersin: yerleri, insanları, fikirleri. Durgunluk seni huzursuz eder, çeşitlilik ise canlandırır. En iyi deneyerek öğrenirsin.',
      strengths:
        'Uyum yeteneği, risk alma cesareti ve uyanık bir zihin. Yeni durumlara hızla ayak uydurur, birbirinden çok farklı insanlarla sohbete girer ve fırsatları erkenden fark edersin.',
      shadows:
        'Özgürlük bir kaçışa dönüşebilir: yükümlülüklerden, sıkıntıdan, rahatsız edici duygulardan. Huzursuzluk ve eğlencede, alışverişte ya da işte aşırılığa kayma eğilimi 5’in tipik tökezleme noktalarıdır.',
      love:
        'Nefes alabilen bir ilişkiye ihtiyacın var. Kıskançlık ve kontrol sevgini boğar, birlikte keşfetmek ise besler. Öğrenme görevin, bağlılığı bir kafes olarak değil, oradan yola çıkabileceğin güvenli bir liman olarak yaşamaktır.',
      work:
        'Seyahat, satış, medya, gazetecilik, etkinlikler, diller ya da proje bazlı işler 5’e uyar. Hareket alanı olmayan bir iş sana çabucak dar gelir. Hiçbir günün diğerine benzemediği ama seni net bir hedefe bağlayan bir görev sana iyi gelir.',
      question: 'Değişiklik özlediğinde aslında neden kaçıyorsun?',
    },
    {
      number: 6,
      name: 'Sorumluluk ve şefkat',
      keywords: ['Özen', 'Uyum', 'Adalet'],
      essence:
        '6, özenin ve birlikte yaşamdaki uyumun sayısıdır. Yaşam yolu sayısı 6 ile başkalarının iyiliğinden kendini sorumlu hissedersin: ailenin, arkadaşlarının, ekibinin ya da komşularının. Güzellik, adalet ve huzurlu bir ev senin için belki itiraf ettiğinden de önemlidir.',
      strengths:
        'Yardımseverlik, güvenilirlik ve denge duygusu. İnsanlar dertleriyle sana gelir, çünkü dinler ve çözüm önerirsin. Ayrıca estetiğe ve atmosfere karşı ince bir sezgin vardır.',
      shadows:
        'Şefkat sınırı aşabilir: Bazen başkalarının neye ihtiyacı olduğunu onlardan iyi bildiğini düşünürsün. Yüksek idealler hayal kırıklıklarına yol açar; hep veren biri de bir gün, bunu dile getirmeden, kendini kullanılmış hisseder.',
      love:
        '6 derin ve bağlayıcı bir ortaklık arar, aileye ve ortak bir yuvaya çok emek verir. Sevgiyi hak etmek zorunda kalmadan kabul ettiğinde ve karşındakine kendi hatalarını yapma hakkı tanıdığında büyürsün.',
      work:
        'Eğitim, sağlık, sosyal hizmet, gastronomi, iç mimarlık ya da danışmanlık 6’ya yakındır. İşinin insanlara somut bir fayda sağlaması senin için önemlidir. Bu arada başkalarının bıraktığı bütün boşlukları tek başına doldurmamaya dikkat et.',
      question: 'Kendi taşıyabileceği hangi yükü şu anda birinin yerine sen taşıyorsun?',
    },
    {
      number: 7,
      name: 'Kavrayış ve iç gözlem',
      keywords: ['Derinlik', 'Analiz', 'İçe çekilme'],
      essence:
        '7, şeylerin ardında yatanı arayışın sayısı olarak görülür. Yaşam yolu sayın 7 ise ilk cevapla nadiren yetinirsin. Düşünür, gözlemler, okur, araştırırsın ve düşüncelerini toparlamak için kendi içine çekildiğin zamanlara ihtiyaç duyarsın. Sessizlik senin için bir boşluk değil, bir kaynaktır.',
      strengths:
        'Analitik keskinlik, derinlik ve bilgiye dayanan bir sezgi. Örüntüleri fark eder, doğru soruları sorar ve modalardan pek etkilenmezsin. Fikrin ağırlık taşır, çünkü üzerinde düşünülmüştür.',
      shadows:
        'İçe çekilmek yalnızlığa, eleştirel düşünce de güvensizliğe dönüşebilir. Duygularını göstermek yerine onları zihninde evirip çevirirsin; başkalarına o zaman mesafeli ya da ulaşılmaz görünürsün.',
      love:
        'Yavaş açılırsın ve yalnızca güvendiğin insanlara. Bir ilişki senin için iyi sohbetlere ve yalnız kalma hakkına ihtiyaç duyar. Öğrenme alanın: her şeyi anlamadan önce de yakınlığa izin vermek.',
      work:
        'Araştırma, bilim, bilişim, analiz, psikoloji, felsefe ya da uzmanlık isteyen zanaatlar 7’ye uyar. En iyi sessizlikte, serbestçe ve derinlemesine dalabileceğin bir konuyla çalışırsın.',
      question: 'Uzun zamandır kendine sorduğun hangi soruyu bir kez yüksek sesle birine sorabilirsin?',
    },
    {
      number: 8,
      name: 'Güç ve yaratma',
      keywords: ['Kararlılık', 'Başarı', 'Sorumluluk'],
      essence:
        '8, fikirler dünyasını sonuçlar dünyasıyla birleştirir. Yaşam yolu sayısı 8 ile görünür ve kalıcı bir etki bırakmak istersin. Başarı, nüfuz, para ve takdir gibi konular sana eşlik eder; bunları illa aradığın için değil, onlarla sorumlu biçimde başa çıkmayı öğrendiğin için.',
      strengths:
        'Kendini kabul ettirme gücü, örgütleme yeteneği ve olanaklara gerçekçi bir bakış. Kaynakları bir araya getirebilir, insanlara liderlik edebilir ve projeleri zor dönemlerden geçirebilirsin. Baskı seni gerginleştirmekten çok netleştirir.',
      shadows:
        '8 kendini kolayca başarı ve statüyle ölçer. O zaman kontrol güvenden, iş de dinlenmekten daha önemli hâle gelir. Aksilikler öz değerini dışarıya gösterdiğinden daha çok sarsabilir.',
      love:
        'Aşkta sadık ve koruyucusun, ilişkiye güven sağlamak istersin. İlişkinin yönettiğin bir proje daha olmamasına dikkat et. Zayıflık göstermene izin verdiğinde ve karşındaki seni bir kez zırhsız gördüğünde yakınlık büyür.',
      work:
        'Girişimcilik, yöneticilik, hukuk, finans, gayrimenkul ya da siyaset 8’e karşılık gelir. Sorumluluğa ve karar alanına ihtiyacın var; bir de kârdan daha büyük bir hedefe. Seninle çalışan insanlara karşı adil olmak burada asıl sınavındır.',
      question: 'Sonuçlarını kimse görmediğinde değerini neyle ölçüyorsun?',
    },
    {
      number: 9,
      name: 'Merhamet ve genişlik',
      keywords: ['Cömertlik', 'İdealizm', 'Bırakmak'],
      essence:
        '9, tek haneli sayıların çemberini kapatır ve hepsinden bir parça taşır. Yaşam yolu sayısı 9 ise kendi dünyanın ötesini düşünürsün: Adalet, başka kültürler ve büyük resim seni meşgul eder. 9’u taşıyan pek çok kişi hayatını, her birinden yeni bir şeyin filizlenebildiği kapanışlar dizisi olarak yaşar.',
      strengths:
        'Cömertlik, hoşgörü ve geniş bir yürek. İnsanlara ilham verebilir, ideallerinin peşinden gidebilir ve başkalarının sıkı sıkıya tuttuğu yerde bırakabilirsin. Sanat ve maneviyat seni çoğu zaman özellikle çeker.',
      shadows:
        'Büyük resim yakındakini gölgede bırakabilir: Dünyayla ilgilenirken kendini unutursun. Kırılan idealler insanı acılaştırır; vedalar da sana dışarıdan göründüğünden daha zor gelir.',
      love:
        'Büyük bir kalple sever, çok şey affedersin. Bazen bir ilişkide bir misyon arar ya da birini kurtarmak istersin; oysa o insanla eşit düzeyde buluşmak daha değerlidir. Ortaklık, senin de almana izin verildiğinde doyurucu olur.',
      work:
        'Sosyal ve insani yardım işleri, sanat, öğretim, tıp, uluslararası kuruluşlar ya da sürdürülebilirlik 9’a uyar. Anlam senin için en az kazanç kadar önemlidir. İşinin senin ötesine uzandığını hissettiğin yerde şaşırtıcı bir dayanıklılık bulursun.',
      question: 'Yeniye yer açmak için neyi kapatabilirsin?',
    },
    {
      number: 11,
      name: 'Sezgi ve ilham',
      keywords: ['İçgörü', 'Duyarlılık', 'Vizyon'],
      essence:
        '11, usta sayıların ilkidir. İçinde çift 1’i, yani öz iradeyi ve yola çıkışı taşır ve inceliğin sayısı olan 2’ye indirgenir. Yaşam yolu sayısı 11 ile çok şey algılarsın, çoğu zaman istediğinden fazlasını. Numerologlar 11’i ilhamın sayısı olarak tanımlar: Fikirler bazen sana yoktan var olmuş gibi gelir ve başkaları gündelik olanın ötesine geçen bir şeye dokunduğunu hisseder.',
      strengths:
        'Sezgi, ilham verme gücü ve empati. İnsanları cesaretlendirebilir ve başkalarına yön veren vizyonlar dile getirebilirsin. Bağlantıları çoğu zaman açıklayabilmeden önce kavrarsın.',
      shadows:
        'Yüksek duyarlılık güç tüketir. Gerginlik, kendinden şüphe ve kendi beklentilerini asla karşılayamama duygusu tipik konular arasındadır. 11’i taşıyan pek çok kişi uzun süre ağırlıklı olarak 2’yi yaşar; bu bir eksiklik değil, bir yoldur.',
      love:
        'Ruh eşliği ve derin bir paylaşım ararsın. Duyarlılığına gülüp geçmeyen ve sana huzur veren biri senin için her türlü heyecandan daha değerlidir.',
      work:
        'Danışmanlık, koçluk, sanat, öğretim, sağlık meslekleri, manevi rehberlik ya da insanlara ilham veren her şey 11’e karşılık gelir. Uyaran bombardımanı seni ele geçirmesin diye geri çekilebileceğin alanlar önemlidir.',
      question: 'En son hangi sessiz önsezine güvenmedin ve ya haklı çıkarsa?',
    },
    {
      number: 22,
      name: 'Vizyonları hayata geçirmek',
      keywords: ['Öngörü', 'İnşa', 'Etki'],
      essence:
        '22, üç usta sayının en güçlüsü kabul edilir ve sıkça “usta inşaatçı” diye anılır. 11’in sezgisini, indirgendiği 4’ün ayakları yere basan tarafıyla birleştirir. Yaşam yolu sayısı 22 ile yalnızca büyük fikirlerin değil, onları taş taş hayata geçirecek donanımın da vardır. Burada mesele kişisel şöhretten çok, pek çok insana hizmet eden bir şeydir.',
      strengths:
        'Uzak görüşlülük, planlama becerisi ve sebat. Vizyonları yapılara dönüştürebilir, ekipleri bir araya getirebilir ve çeyrekler yerine on yıllarla düşünebilirsin.',
      shadows:
        'Büyük işler başarma beklentisi insanı felç edebilir. 22’yi taşıyanların bir kısmı kendini bunalmış hisseder ve 4’ün güvenli alanına çekilir, diğerleri ise tükenene kadar çalışır. Kontrolü bırakmak sana zor gelir ve başkalarının hatalarını çabucak kişisel algılarsın.',
      love:
        'Taşıyan ve seninle birlikte büyüyen bir ortaklık ararsın: birlikte bir şeyler kuran bir ekip. Büyük planların yanında şefkate, oyuna ve hafifliğe de yeterince zaman kalmasına dikkat et.',
      work:
        'Mimarlık, mühendislik, şirket kurmak, vakıflar, siyaset ya da toplumsal bir misyonu olan kuruluşlar 22’ye yakındır. Etkisini yıllarla ölçtüğün projelere ve sorumluluk emanet edebileceğin insanlara ihtiyacın var.',
      question: 'Hangi küçük ve somut adım büyük fikrini bugün biraz daha gerçek kılardı?',
    },
    {
      number: 33,
      name: 'Taşıyan adanmışlık',
      keywords: ['Adanmışlık', 'Öğretmek', 'İyileştiren ilgi'],
      essence:
        '33, usta sayıların en nadir olanıdır: Bu hesaplama yöntemiyle 1900’den bu yana doğum tarihlerinin yüzde birinden azında ortaya çıkar. Özenin sayısı olan 6’ya indirgenir ve 3’ün yaratıcılığını çift hâlde taşır. Numerologlar ona öğretmenin ya da koşulsuz ilginin sayısı der. Yaşam yolu sayısı 33 ile başkalarının yanında olma ve acıyı hafifletme ihtiyacını güçlü biçimde hissedersin, çoğu zaman daha genç yaşta.',
      strengths:
        'Merhamet, sabır, yaratıcılık ve zor zamanlarda insanlara tutunacak bir dal olabilme yeteneği. Bilgini sıcaklıkla aktarabilir ve toplulukları bir arada tutabilirsin.',
      shadows:
        '33’ün tehlikesi kendini feda etmektir: Kendi ihtiyaçlarını, bedenin ya da ruhun sınır koyana kadar ertelersin. Herkese yardım edemediğinde yüksek idealler suçluluk duygusuna dönüşebilir.',
      love:
        'Kendini adayarak ve büyük bir anlayışla seversin. Bir ilişki, bir kurtarma görevine dönüşmediğinde ve başkalarına gösterdiğin özeni sana da gösterilmesine izin verdiğinde sağlıklı kalır.',
      work:
        'Öğretim, pedagoji, bakım, terapi, manevi rehberlik, sosyal projeler ve insanlara dokunan sanatsal işler 33’e karşılık gelir. Net çalışma saatleri ve kendine ait dinlenme ritüelleri senin için bir lüks değil, bir ön koşuldur.',
      question: 'Sen herkesle ilgilenirken seninle kim ilgileniyor?',
    },
  ],
  copy: {
    title: 'Yaşam Yolu Sayısı Hesaplama: Numeroloji ve Anlamları',
    description:
      'Yaşam yolu sayısı hesaplama: Doğum tarihini gir, hesabı adım adım gör; 1’den 9’a kadar sayıların ve 11, 22, 33 usta sayılarının anlamını oku.',
    h1: 'Yaşam Yolu Sayısı Hesaplama',
    linkLabel: 'Yaşam Yolu Sayısı Hesaplama',
    home: 'Ana Sayfa',
    lead: 'Yaşam yolu sayın doğum tarihinden çıkar. Gününü, ayını ve yılını gir: Hesaplayıcı sana hesabın her adımını, sonucu ve anlamını gösterir; 1’den 9’a kadar sayılar ve 11, 22, 33 usta sayıları için.',
    form: { day: 'Gün', month: 'Ay', year: 'Doğum yılı', submit: 'Yaşam yolu sayımı hesapla' },
    result: {
      overline: 'Yaşam yolu sayın',
      calc: 'Hesaplama',
      day: 'Gün',
      month: 'Ay',
      year: 'Yıl',
      sum: 'Toplam',
      masterKept: 'Usta sayı, indirgenmez',
      master: 'Temel sayısı {root} olan usta sayı',
      readMore: 'Yaşam yolu sayısı {n} anlamını oku',
      readRoot: 'Temel sayı {root} metnini oku',
      again: 'Başka bir tarih hesapla',
      birthCard: 'Uygun tarot doğum kartını hesapla',
    },
    howTitle: 'Yaşam yolu sayısı nasıl hesaplanır',
    how: [
      'Doğduğun günü tek haneye indir: Rakamlarını topla ve tek haneli bir sayı kalana kadar bunu tekrarla. Ayın 17’sinde doğduysan 1 + 7 = 8 olur.',
      'Aynısını ay ve doğum yılı için yap. Aralık (12) 1 + 2 = 3 olur; 1992 yılı 1 + 9 + 9 + 2 = 21, ardından 2 + 1 = 3 olur.',
      'Üç sonucu topla ve tek haneli bir sayı çıkana kadar yine rakamlarını topla: 8 + 3 + 3 = 14, 1 + 4 = 5. Bu, yaşam yolu sayındır.',
      'Yol üzerinde 11, 22 ya da 33 çıkarsa sayı olduğu gibi kalır. Bunlar usta sayılardır. Daha fazla indirgenmezler, ama temel sayıları (11 → 2, 22 → 4, 33 → 6) da birlikte okunur.',
    ],
    example:
      'Artık gün örneği: 29 Şubat 1996 → gün 2 + 9 = 11 (usta sayı, indirgenmez), ay 2, yıl 1 + 9 + 9 + 6 = 25 → 2 + 5 = 7 → 11 + 2 + 7 = 20 → 2 + 0 = 2. Yaşam yolu sayısı 2.',
    methodTitle: 'Diğer hesaplayıcılar neden bazen farklı sonuç gösterir',
    method:
      'Yaygın iki hesaplama yolu vardır. Bu hesaplayıcı önce günü, ayı ve yılı ayrı ayrı indirger; pek çok numerolog da bu yolu öğretir. Bazıları ise tarihin sekiz rakamını tek seferde toplar. 1’den 9’a kadar sayılarda iki yol her zaman aynı sonucu verir; yalnızca usta sayılarda fark çıkabilir. 25 Aralık 1985 ayrı ayrı hesaplandığında 7 + 3 + 5 = 15 → 6 verir, bütün rakamlar birlikte toplandığında ise 33. Temel sayı her iki durumda da 6’dır.',
    overviewTitle: 'Tüm yaşam yolu sayılarına genel bakış',
    numbersTitle: '1’den 9’a yaşam yolu sayıları ve anlamları',
    numbersIntro:
      'Her sayı yetenekleri, öğrenme alanlarını ve tipik gerilimleri anlatır; değişmez özellikleri değil. Metinleri kendini gözlemlemek için bir öneri olarak oku ve sana uygun gelen kısmı al.',
    mastersTitle: 'Usta sayılar 11, 22 ve 33',
    mastersIntro:
      'Hesaplaman 11, 22 ya da 33 veriyorsa numerologlar usta sayıdan söz eder. Usta sayı, temel sayısının yoğunlaşmış hâli kabul edilir: daha fazla potansiyel, ama daha fazla gerilim de. Bu yüzden temel sayının metnini de oku; usta sayı taşıyan pek çok kişi kendini orada en az o kadar tanır.',
    labels: {
      essence: 'Öz',
      strengths: 'Güçlü yönler',
      shadows: 'Gölge yönler',
      love: 'Aşk ve ilişkiler',
      work: 'Kariyer',
      question: 'Düşünmen için bir soru',
      master: 'Usta sayı · Temel sayı {root}',
      root: 'Temel sayı {root} metnini oku',
    },
    difference: {
      title: 'Yaşam yolu sayısı ve kader sayısı: farkı ne?',
      paragraphs: [
        'Türkçe kaynaklarda terimler tutarlı kullanılmaz. Bazı rehberler ve hesaplayıcılar “kader sayısı” ya da “yaşam sayısı” der ve tam olarak burada doğum tarihinden hesapladığın sayıyı kasteder. Kader sayını arıyorsan ve bu sayının doğum tarihinden çıkması gerekiyorsa doğru yerdesin.',
        'Pisagor numerolojisinde ise kader sayısı (sıkça “ifade sayısı” da denir) çoğunlukla başka bir şeyi anlatır: tam doğum adından çıkan bir sayıyı. Her harfe 1’den 9’a kadar bir değer verilir (A, J ve S 1, B, K ve T 2 sayılır ve böyle devam eder) ve toplam, doğum tarihinde olduğu gibi indirgenir.',
        'İki sayı farklı sorulara cevap verir: Doğum tarihinden çıkan yaşam yolu sayısı numerolojide yolu ve öğrenme görevlerini, isimden çıkan sayı ise daha çok yetenekleri ve kendini ifade etme biçimini anlatır. Bu hesaplayıcı yalnızca yaşam yolu sayısını hesaplar. Başka kaynaklarda hangi sayının kastedildiğine dikkat et; yoksa iki farklı şeyi karşılaştırırsın.',
      ],
    },
    limits: {
      title: 'Numerolojinin sınırları',
      paragraphs: [
        'Numeroloji sembolik bir sistemdir, bilim değil. Bir doğum tarihinin rakamları toplamının karakter, ilişkiler ya da mesleki başarı hakkında bir şey söylediğini kanıtlayan hiçbir çalışma yoktur. Sayıların anlamları ölçüme değil, geleneğe ve yoruma dayanır.',
        'Hesaplama yolu bile bir uzlaşımdır: Günün, ayın ve yılın ayrı ayrı mı indirgendiği yoksa bütün rakamların birlikte mi toplandığı, 33’ün usta sayı sayılıp sayılmadığı okuldan okula değişir. Bilimsel anlamda “doğru” bir yaşam yolu sayısı yoktur.',
        'Yine de yaşam yolu sayısı bir ayna olarak işe yarayabilir. Metinler kendin hakkında düşünmeni sağlayacak kavramlar sunar: Kendimi nerede tanıyorum, nerede itiraz ediyorum? Çoğu zaman tam da itiraz çok şey söyler. Sayı geleceğin hakkında bir şey öngörmez; önemli kararlarda ne kendi yargının ne de sağlık, para ya da hukuk konusundaki uzman görüşünün yerini tutar.',
      ],
    },
    tarot: {
      title: 'Tarotta sayılar: doğum kartı ve yıl kartı',
      text: 'Doğum tarihi tarotta da rol oynar. Tarot doğum kartı için gün, ay ve yıl toplanır ve 22 Büyük Arkana’dan birine ulaşılana kadar indirgenir. Bu hesabın sonunda duran ruh kartı her zaman yaşam yolu sayının temel sayısıyla aynı numarayı taşır: Yaşam yolu sayın 7 ise ruh kartın “Savaş Arabası” (VII), 11 ise “Baş Rahibe” (II) olur. Tarot yıl kartı ise doğum yılı yerine merak ettiğin yılla hesaplanır ve o on iki ay için bir tema gösterir.',
      birthCard: 'Tarot Doğum Kartı Hesaplama',
      yearCard: 'Yıl kartını hesapla',
    },
    faqTitle: 'Yaşam yolu sayısı hakkında sık sorulan sorular',
    faq: [
      {
        question: 'Yaşam yolu sayımı nasıl hesaplarım?',
        answer:
          'Günü, ayı ve doğum yılını ayrı ayrı rakamlarının toplamına indir, üç sonucu topla ve 1’den 9’a kadar bir sayı kalana kadar yine rakamlarını topla. 11, 22 ve 33 usta sayı olarak kalır. Yukarıdaki hesaplayıcı sana her adımı gösterir.',
      },
      {
        question: 'En iyi yaşam yolu sayısı hangisi?',
        answer:
          'Hiçbiri. Her sayının güçlü ve gölge yönleri vardır; usta sayılar da bir rütbe değil, farklı bir renktir. Karşılaştırmaktan daha yararlı olan, metnin sana kendin hakkında ne düşündürdüğünü sormaktır.',
      },
      {
        question: 'Usta sayı nedir?',
        answer:
          '11, 22 ve 33 numerolojide daha fazla indirgenmez. Temel sayıları 2, 4 ve 6’nın yoğunlaşmış biçimi kabul edilirler; daha büyük potansiyel ve daha büyük gerilimle. Yol üzerinde bir usta sayı çıkıp çıkmadığı hesaplama yoluna da bağlıdır.',
      },
      {
        question: 'Başka bir hesaplayıcı neden farklı bir yaşam yolu sayısı gösteriyor?',
        answer:
          'Çoğunlukla günü, ayı ve yılı ayrı ayrı indirgemek yerine tarihin bütün rakamlarını tek seferde topladığı için. 1’den 9’a kadar sayılarda iki yol her zaman aynı sonucu verir; farklar yalnızca usta sayılarda görülür. Temel sayı aynı kalır.',
      },
      {
        question: 'Yaşam yolu sayısı hayat boyunca değişir mi?',
        answer:
          'Hayır, yalnızca doğum tarihine bağlıdır. Her yıl değişen ise doğum yılı yerine içinde bulunduğun yılla hesaplanan kişisel yıl sayısıdır. Tarotta ona yıl kartı karşılık gelir.',
      },
      {
        question: 'Yaşam yolu sayısı ile kader sayısı aynı şey mi?',
        answer:
          'Çoğu zaman evet: Pek çok Türkçe kaynak iki terimi de doğum tarihinden çıkan sayı için kullanır. Pisagor numerolojisinde ise kader sayısı genellikle doğum adından çıkan sayıdır. Ayrıntılar yukarıdaki “Yaşam yolu sayısı ve kader sayısı” bölümünde.',
      },
      {
        question: '29 Şubat’ta doğduysam nasıl hesaplarım?',
        answer:
          'Normal şekilde, gün 29 ve ay 2 ile. 29, 2 + 9 = 11 eder; bu, gün için indirgenmeden kalan bir usta sayıdır. Bu tarihle hesaplanmış bir örneği yukarıdaki hesaplama bölümünde bulabilirsin.',
      },
    ],
  },
}
