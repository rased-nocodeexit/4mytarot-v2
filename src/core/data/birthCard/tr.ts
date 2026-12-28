import type { BirthCardCopy } from '../birthCardContent'

export const tr: BirthCardCopy = {
  title: 'Tarot Doğum Kartı Hesaplama: Kişilik ve Ruh Kartı',
  description:
    'Doğum tarihinle tarot doğum kartını ücretsiz hesapla: kişilik kartı ve ruh kartı, adım adım hesap ve 22 Büyük Arkana kartının doğum kartı olarak anlamı.',
  h1: 'Tarot Doğum Kartı Hesaplama',
  lead:
    'Doğum tarihin Büyük Arkana’dan iki karta işaret eder: kişilik kartı ve ruh kartı. Bu kartlar çekilmez, hesaplanır. Sonuçta hesabın her adımını görür, kendin de kontrol edebilirsin.',
  linkLabel: 'Tarot doğum kartı hesaplama',
  form: { day: 'Gün', month: 'Ay', year: 'Doğum yılı', submit: 'Doğum kartımı hesapla' },
  result: {
    overline: 'Doğum kartların',
    personality: 'Kişilik kartı',
    soul: 'Ruh kartı',
    both: 'Kişilik ve ruh kartı',
    middle: 'Bağlayan kart',
    calc: 'Hesap',
    again: 'Başka bir tarih hesapla',
    lexicon: 'Tarot sözlüğünde {card}',
    yearCard: 'Yıl kartını hesapla',
    reading: 'Açılıma başla',
  },
  howTitle: 'Doğum kartı nasıl hesaplanır?',
  how: [
    'Doğduğun günü, ayı ve yılı tam sayı olarak topla. 6 Mayıs 1969 için 6 + 5 + 1969 = 1980 eder.',
    'Bu sayının rakamlarını topla. Sonuç 22’den büyükse rakamlarını bir kez daha topla. Elde ettiğin sayı, Rider-Waite-Smith destesinin Büyük Arkana’sında kişilik kartının numarasıdır. 22, destede 0 numarayı taşıyan {c0} kartına karşılık gelir.',
    'Ruh kartı için kişilik kartının sayısındaki rakamları tek haneli bir sayı kalana kadar topla. İlk sonuç zaten tek haneliyse kişilik kartın ile ruh kartın aynı karttır.',
    'Bir sayı özeldir: 19 önce 10’a, sonra 1’e iner. Bu yüzden 19 çıkan kişinin üç kartı olur: {c19}, {c10} ve {c1}.',
    'Bu yöntemi 1980’lerde Amerikalı tarot yazarları Angeles Arrien ve Mary K. Greer yaygınlaştırdı. Doğum kartına yaşam kartı dendiği de olur.',
  ],
  example:
    'Örnek: 6 Mayıs 1969 → 6 + 5 + 1969 = 1980 → 1 + 9 + 8 + 0 = 18 → {c18} (kişilik kartı) → 1 + 8 = 9 → {c9} (ruh kartı).',
  termsTitle: 'Doğum kartı, kişilik kartı, ruh kartı: hangisi ne?',
  terms: [
    {
      term: 'Doğum kartı ya da yaşam kartı',
      text: 'İkisi aynı şeyin adıdır: doğum tarihinden çıkan ve ömür boyu değişmeyen kartlar. Kimi bu adı yalnızca kişilik kartı için, kimi iki kartın tamamı için kullanır.',
    },
    {
      term: 'Kişilik kartı',
      text: '22’ye kadar olan ilk sayının kartıdır. Dünyaya nasıl yaklaştığını anlatır: başkalarının sende gördüğü güçlü yanları, davranış biçimini ve gündelik hayatta sık sık karşına çıkan konuları.',
    },
    {
      term: 'Ruh kartı',
      text: 'Tek haneli sayının kartıdır; her zaman 1’den 9’a kadar olan dokuz karttan biridir. Seni içten içe neyin harekete geçirdiğini, kimse görmese de senin için neyin önemli olduğunu anlatır.',
    },
    {
      term: 'Yıl kartı',
      text: 'Aynı yolla hesaplanır, ama doğum yılı yerine merak ettiğin yıl kullanılır. Bu yüzden her yıl değişir, doğum kartları ise aynı kalır.',
    },
  ],
  tableTitle: 'Tüm doğum kartları: sayı, kişilik kartı, ruh kartı',
  tableIntro: 'Tablo hangi sayıya hangi kartların denk geldiğini gösterir. Böylece sonucunu elle kontrol edebilirsin.',
  tableHead: { number: 'Sayı', personality: 'Kişilik kartı', soul: 'Ruh kartı' },
  tableNote:
    'Tabloda 1 yok, çünkü ilk sayı olarak hiç çıkmaz. 1900 ile 2100 arasındaki doğum tarihlerinde gün, ay ve yılın toplamı 1902 ile 2143 arasındadır ve bu sayılardan hiçbirinin rakamları toplamı 1 etmez. Bu yüzden {c1} kartı yalnızca 10 ve 19 sayılarının ruh kartı olarak görünür.',
  listTitle: 'Doğum kartı olarak 22 Büyük Arkana',
  listIntro:
    'Her kart bir yatkınlığı ve öğrenilecek bir şeyi anlatır, değişmez bir kaderi değil. Kişilik kartının ve ruh kartının metnini birlikte oku; resim ancak ikisi yan yana gelince ortaya çıkar.',
  cards: [
    'Doğum kartı olarak 22’den gelir; destede kendi numarası olmayan tek iki haneli sonuçtur. Uzun uzun plan yapmaktansa yola çıkmayı seçen, ucu açık bir sonucu baştan belirlenmiş bir sondan daha az ürkütücü bulan insanları anlatır. Güçlü yanın önyargısız bakışındır: herkesin çözülmüş saydığı soruyu sen sorarsın. Öğrenilecek şey, başlangıcın heyecanı geçtiğinde de devam edebilmektir. Ona eşlik eden ruh kartı {c4} kartıdır ve özgürlüğün inebileceği bir zemine ihtiyacı olduğunu hatırlatır.',
    'Bugünkü doğum tarihlerinde bu kart hiçbir zaman kişilik kartı olmaz; {c10} ve {c19} kartlarının ardındaki ruh kartıdır. Eldekiyle bir şey ortaya koyma becerisini simgeler: masada asa, kupa, kılıç ve tılsım durur, eksik bir şey yoktur. Ruh kartı olarak yetenekten çok yönü sorar: dikkatini neye veriyorsun? Bu karta sahip olanlar çoğu zaman şunu öğrenir: söz ile eylem örtüştüğünde iş karşılık bulur. Gölge yanı gösteriştir; arkasında bir niyet olmayan parlak bir görüntü.',
    'Önce dinleyip sonra konuşanların kartıdır. Doğum kartı olarak ortamdaki havayı ve söylenmeyeni ince ince sezmeyi anlatır. Ne düşündüğünü bilmek için geri çekilmeye ihtiyaç duyarsın; aceleyle verilen kararlar sana olgunlaşmasına izin verilenler kadar iyi gelmez. Öğrenilecek şey, bildiğine güvenmek ve onu kendine saklamak yerine dile getirmektir. Ruh kartı olarak {c11} ve {c20} kartlarına eşlik eder ve ikisine de aynı soruyu bırakır: hüküm vermeden önce iç ses ne diyor?',
    'Bu kart, zaman tanınan büyümeyi anlatır. Doğum kartı olarak bir şeyi yeşertmeyi bilen insanları tarif eder: bir işi, bir bahçeyi, bir evi, başka insanları. Dünyayı en çok duyularınla algılarsın ve bolluğun, güzelliğin olduğu yerde rahat edersin. Öğrenilecek şey özenin ölçüsüdür: kendini ihmal etmeden vermek ve büyümüş olanı bırakabilmek. Ruh kartı olarak {c12} ve {c21} kartlarına eşlik eder, ikisine de sabır katar. Bazı şeyler hızlandırılamaz, yalnızca beslenir.',
    'Taşıyan düzenin kartıdır. Doğum kartı olarak sorumluluk alan, yapı kuran ve sözünde duran insanları anlatır. Kimin neden sorumlu olduğunu ve sınırların nerede durduğunu düşünürsün; bu, başkalarına bazen istediklerinden de fazla güven verir. Öğrenilecek şey, yön vermek ile denetlemek arasındaki farktır: kural insanlar içindir, insanlar kural için değil. Ruh kartı olarak {c13} ve {c0} kartlarına eşlik eder. Birine bir bitişten sonra yeniden kurma gücü, ötekine yola çıkılacak sabit bir nokta verir.',
    'Bu kart, aktarılan bilgiyi simgeler. Doğum kartı olarak değerlere, törenlere ve aidiyete önem veren; öğretmeyi, eşlik etmeyi ya da arabuluculuk yapmayı seven insanları anlatır. Bir kuralın neye yaradığını sorarsın ve bir topluluğun ortak bir şeyi birlikte taşıdığı yerde kendini evinde hissedersin. Öğrenilecek şey, devraldığını olduğu gibi kabul etmek ya da toptan reddetmek yerine sınamak ve kimse bakmazken de ayakta kalan inancını bulmaktır. Ruh kartı olarak {c14} kartına eşlik eder ve ona doğru karışım için içsel bir ölçü verir.',
    'Bu kart romantizmden çok seçimle ilgilidir. Doğum kartı olarak kendini ilişki içinde anlayan insanları tarif eder: sohbette, karşısındakinin yüzünde, iki olasılığı tartarken. Bir şeyin sana uyup uymadığını çabuk sezersin ve değerlerine aykırı davranman gerektiğinde zorlanırsın. Öğrenilecek şey kararın bütünüdür: evet demek ve o evetin dışarıda bıraktığını gerçekten bırakmak. Ruh kartı olarak {c15} kartına eşlik eder; orada, daralmış her bağın ardında bir zamanlar özgür bir seçim olduğunu gösterir.',
    'Yönün kartıdır. Doğum kartı olarak iradesi güçlü, bir hedefe ihtiyaç duyan ve hiçbir şey ilerlemediğinde huzursuzlanan insanları anlatır. Arabanın önündeki iki sfenks ayrı yönlere bakar; senin ustalığın, birbirine zıt dürtüleri hiçbirini susturmadan bir arada tutmaktır. Öğrenilecek şey, hızın ilerleme demek olmadığı ve her direncin bir rakip olmadığıdır. Ruh kartı olarak {c16} kartına eşlik eder ve ona bir kırılmadan sonra yeniden rota bulma becerisi verir.',
    'Kartta bir kadın, elinde hiçbir silah olmadan bir aslanın ağzını sakince kapatır. Doğum kartı olarak gücü sessiz olan insanları anlatır: sabır, sıcaklık, uzun soluk. Yoğun duygularla, kendininkilerle de başkalarınınkilerle de onları ezmeden baş edebilirsin. Öğrenilecek şey, öfkeyi ve arzuyu geriye hiçbir şey kalmayana dek ehlileştirmek değil, onları itici güç olarak kullanmaktır. Ruh kartı olarak {c17} kartına eşlik eder; çünkü umut, güzel bir düşünceden öteye geçmek için dayanıklılık ister.',
    'Bu karttaki kişi fenerini kendi taşır. Doğum kartı olarak işin özüne inen ve bunun için mesafeye ihtiyaç duyan insanları anlatır. En iyi tek başına ve kendi hızında öğrenirsin; yüzeysel cevaplar sana nadiren yeter. Bu karta sahip birçok kişi, tam da kendini öne sürmediği için fikrine başvurulan biri olur. Öğrenilecek şey, yalnızlığı saklanılacak bir yer değil bir kaynak olarak kullanmak ve bulduğunu paylaşmaktır. Ruh kartı olarak {c18} kartına eşlik eder ve ona belirsiz yollar için bir ışık verir.',
    'Kişilik kartı olarak değişimi erken fark eden ve yeni bir duruma uyum sağlayabilen insanları anlatır. Döngülerle düşünürsün: yukarıda olan yukarıda kalmaz, aşağıda olan aşağıda kalmaz. Bu da bir şeyler döndüğünde seni çoğu kişiden daha sakin tutar. Öğrenilecek şey, etkileyebileceğin şey ile yalnızca akışına uyabileceğin şeyi ayırt etmektir. Ruh kartın {c1} kartıdır: çark değişimi getirir, o da bununla ne yaptığını sorar. 19 sayısının üçlüsünde bu kart ayrıca {c19} ile {c1} kartları arasında durur.',
    'Karttaki kişi terazi ve kılıç tutar: tartmak ve karar vermek. Kişilik kartı olarak hakkaniyet duygusu güçlü, neden ile sonucu birlikte düşünen ve kararlarının arkasında duran insanları anlatır. Yerine oturmayan şeylere katlanmakta zorlanırsın; bir şeyin gerçekte nasıl olduğunu bilmek istersin. Öğrenilecek şey, katılaşmadan adil olmaktır; kendine karşı da. Ona eşlik eden ruh kartı {c2} kartıdır. Net hükme kanıtlanamayanı ekler ve söylenmeyenin de gerçeğin parçası olduğunu hatırlatır.',
    'Karttaki kişi kendi isteğiyle asılıdır: yüzü sakindir, başının çevresinde bir ışık halkası vardır. Kişilik kartı olarak olaylara çoğunluktan farklı bakan ve bir cevabın olgunlaşmasını bekleyebilen insanları anlatır. Çözümü çoğu zaman tam da zorlamayı bıraktığın anda bulursun. Öğrenilecek şey, teslimiyet ile yerinde saymayı ayırt etmek ve açık bir hayırın gerektiği yerde kendini başkaları için feda etmemektir. Ona eşlik eden ruh kartı {c3} kartıdır; duraklamayı bir şeyin büyüdüğü bir zamana çevirir.',
    'Tarotta bu kart bedensel ölümü değil, bir dönemin bitişini anlatır; doğum kartı için de böyledir. Kişilik kartı olarak geçişleri iyi tanıyan insanları tarif eder: bir şeyin bittiğini erken fark edersin ve başkaları hâlâ tutunurken bırakabilirsin. Çoğu zaman başkalarına değişim dönemlerinde eşlik edersin. Öğrenilecek şey, aceleyle kapatmamak ve bitene hakkıyla veda etmektir. Ona eşlik eden ruh kartı {c4} kartıdır: ortalık toplandıktan sonra yeniden kurar ve değişime sağlam bir biçim verir.',
    'Kartta bir melek iki kupa arasında su aktarır. Kişilik kartı olarak zıtları birleştiren insanları anlatır: arabuluculuk eder, karıştırır, uygun dozu bulursun. Uçlar sana göre değildir; hedeflerine güç gösterisinden çok istikrarla ulaşırsın. Öğrenilecek şey, dengeyi çatışmadan kaçmakla karıştırmamaktır; çünkü bir karışım bazen belirgin bir malzeme ister. Ona eşlik eden ruh kartı {c5} kartıdır. Doğru ölçüye dair sezgine, yönünü belirleyebileceğin bir inanç kazandırır.',
    'Bu kart, neye bağlandığımızın adını koyar. Kişilik kartı olarak yaşama iştahı büyük, mizah sahibi; güce, arzuya ve bağımlılığa, hem kendinde hem başkalarında, keskin bir gözle bakan insanları anlatır. Tabular seni pek etkilemez, genelde susulan şeyi sen söylersin. Resimdeki zincirler boyunda gevşek durur. Öğrenilecek şey, seni neyin bağladığını görmek ve bunu isteyip istemediğine karar vermektir. Ona eşlik eden ruh kartı {c6} kartıdır; her bağın yenilenebilecek ya da çözülebilecek bir seçim olarak kaldığını hatırlatır.',
    'Kart, ayakta tutulamayan bir şeyin çöktüğü anı gösterir. Kişilik kartı olarak sahte güvenliğe katlanamayan insanları anlatır: rahatsız eden gerçeği söyler, tıkanmış durumları harekete geçirirsin; bu herkesi sevindirmez. Krizler seni başkalarından daha az korkutur, çünkü ardından netliğin geldiğini bilirsin. Öğrenilecek şey, yalnızca onarım isteyen bir şeyi yıkmamaktır. Ona eşlik eden ruh kartı {c7} kartıdır; bu özgürleştirici enerjiye bir yön verir ki sarsıntıdan sonra bir yol başlasın.',
    'Destede bu kart yıkılan kuleden sonra gelir: ardından gökyüzü yeniden görünür. Kişilik kartı olarak hiçbir şeyi süslemeden başkalarına güven veren insanları anlatır. Nelerin mümkün olabileceğini sezersin ve sade zamanlarda da ideallerine bağlı kalırsın. Resimdeki kadın suyu hem toprağa hem göle döker; çünkü vermek ile yeniden doldurmak birbirine bağlıdır. Öğrenilecek şey, hayali ilk adıma çevirmektir. Burada ruh kartı {c8} sabır ve dayanıklılıkla yardımcı olur.',
    'Bu karttaki ışık yalnızca yarı yarıya aydınlatır: hatlar görünür, ayrıntılar görünmez. Kişilik kartı olarak hayal gücü kuvvetli, rüyaları canlı ve ortamın havasını ince sezen insanları anlatır. Yüzeyin altında olanı fark edersin; çoğu zaman yaratıcı ya da insanlarla ilişkide yeteneklisindir. Öğrenilecek şey, sezgi ile kaygıyı birbirinden ayırmaktır; çünkü her duygu bir olgu değildir. Burada ruh kartı {c9} sana yardım eder: neyin gerçekten orada olduğunu adım adım sınadığın kendi ışığını simgeler.',
    'İki eşlikçisi olan tek kişilik kartıdır: 19, 10 olur; 10 da 1 olur. Sıcaklık yayan, görünür olmayı seven ve yaşama sevincini başkalarına bulaştıran insanları anlatır. Dünyaya açık yüreklilikle yaklaşır, neler yapabildiğini gösterirsin. Öğrenilecek şey, parlamadığın günleri de kabul etmek ve yanındakilerin de parlamasına izin vermektir. {c10} kartı her şeyin evreler hâlinde ilerlediği bilgisini getirir. Ruh kartı {c1} ise enerjini neye yöneltmek istediğini sorar.',
    'Resimde insanlar çağrıldıkları için doğrulur. Kişilik kartı olarak hayatını tekrar tekrar gözden geçiren ve adres değiştirmekten öte bir yeni başlangıcı başarabilen insanları anlatır. Hesabını çıkarabilir, affedebilir ve eski bir dönemi bilerek kapatabilirsin. Çoğu zaman neye çağrıldığını açıkça hissedersin. Öğrenilecek şey, kendin ve başkaları hakkındaki hükmü yumuşak tutmak ve büyük uyanış çağrısını beklememektir. Ruh kartı {c2}, o çağrıyı alçak sesle ve içeriden duymana yardım eder.',
    'Büyük Arkana bu kartla biter: bir çember kapanır. Kişilik kartı olarak bütünü gözden kaçırmayan, işleri sonuna kadar götüren ve pek çok yerde yolunu bulan insanları anlatır. Birbirine ait olanı birleştirirsin ve bir şey tam oturduğunda huzur duyarsın. Öğrenilecek şey bitişten sonra gelir: tamamlanmışlıkta durup kalmamak, bir sonraki çembere başlamak ve yarım kalana katlanmak. Ruh kartı {c3}, büyümenin keyfinin bitmiş sonuçtan daha önemli kalmasını sağlar.',
  ],
  useTitle: 'Doğum kartlarınla ne yapabilirsin?',
  use: [
    'İki kartı bir çift olarak oku: kişilik kartı nasıl davrandığını, ruh kartı nedenini gösterir.',
    'Resimlere dikkatle bak. İlk hangi ayrıntı gözüne çarpıyor, hangisi seni rahatsız ediyor? Bu çoğu zaman her yorumdan fazlasını söyler.',
    'Doğum kartlarından biri bir açılımda çıkarsa buna dikkat et: sana genel olarak eşlik eden bir konuya dokunuyordur.',
    'Onları yıl kartınla karşılaştır: doğum kartları kalır, yıl kartı önümüzdeki on iki ayın ağırlık noktasını gösterir.',
    'Açıklamayı bir öneri olarak al. Uymayanı bırak: bir hesap seni senden iyi tanımaz.',
  ],
  faq: [
    {
      q: 'Kişilik kartı ile ruh kartı arasındaki fark nedir?',
      a: 'Kişilik kartı 22’ye kadar olan ilk sayıya aittir; dışarıdan nasıl göründüğünü ve nasıl davrandığını anlatır. Ruh kartı o sayıdan elde edilen tek haneli sayıya aittir; bunu yaparken seni neyin harekete geçirdiğini anlatır. İkisine birlikte doğum kartları ya da yaşam kartları denir.',
    },
    {
      q: 'Neden yalnızca bir doğum kartım var?',
      a: 'İlk rakam toplamı zaten tek haneliyse, örneğin 2002 → 4, indirgenecek bir şey kalmaz. O zaman kişilik kartın ile ruh kartın aynı karttır ve o kartın konusu sende özellikle belirgindir.',
    },
    {
      q: 'Neden üç kartım var?',
      a: 'Bu yalnızca 19’da olur. 19’un rakamları toplamı 10, 10’un rakamları toplamı 1 eder. Bu yüzden kişilik kartı {c19} yanına bağlayan kart olarak {c10}, ruh kartı olarak da {c1} gelir.',
    },
    {
      q: 'Tarot doğum kartını hesaplamanın başka yolları var mı?',
      a: 'Evet. Kimileri önce gün, ay ve yılı toplamak yerine tarihin bütün rakamlarını tek tek toplar. Ruh kartı iki yolda da aynıdır; kişilik kartı değişebilir. Numaralama da önemlidir: Rider-Waite-Smith destesinde {c8} 8, {c11} 11 numaradır; Marsilya Tarotu’nda bunun tersi geçerlidir. Bu sayfa Arrien ve Greer’in yöntemini Rider-Waite-Smith numaralamasıyla kullanır.',
    },
    {
      q: 'Doğum kartım geleceğim hakkında bir şey söyler mi?',
      a: 'Hayır. Doğum kartı kendin üzerine düşünmene yarayan bir imgedir; bir kehanet ya da kişilik testi değildir. Psikolojik, tıbbi ya da hukuki danışmanlığın yerini tutmaz.',
    },
    {
      q: 'Tarot yıl kartından farkı nedir?',
      a: 'Doğum kartı doğum yılınla hesaplanır ve hiç değişmez. Yıl kartı söz konusu yılla hesaplanır, bu yüzden her yıl değişir. Birçok kişi yıl kartını doğum kartlarının zemininde okur.',
    },
  ],
}
