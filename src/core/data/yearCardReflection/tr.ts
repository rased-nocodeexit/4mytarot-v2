import type { YearCardReflectionTexts } from './types'

export const yearCardReflectionTR: YearCardReflectionTexts = {
  labels: {
    path: 'Kartın nasıl hesaplandı',
    questions: 'Yılın için sorular',
    example: 'Bu kartla nasıl çalışabilirsin',
  },
  method: {
    title: 'Hesaplama yöntemimiz ve kart numaralandırması',
    ours: [
      'Doğum gününün gün ve ayını, seçtiğin yılın tam sayısına ekleriz. Ardından sayı 22 ya da daha küçük olana kadar toplamın rakamlarını tekrar tekrar toplarız. Doğum yılın hesaba katılmaz; 29 Şubat ise her yıl 29 + 2 olarak sayılır.',
      'Çıkan sayı, kartın Rider-Waite-Smith tarotundaki numarasıdır: Güç VIII, Adalet ise XI numaralıdır. 22, destede 0 numarasını taşıyan Deli kartını temsil eder. Böylece sonuç her zaman 22 Büyük Arkana kartından biri olur.',
    ],
    differTitle: 'Başka hesaplayıcılar neden farklı bir kart verebilir?',
    differ: [
      {
        title: 'Sayılar yerine rakamlar',
        text: 'Bazı hesaplayıcılar tarihi ve yılı önce tek tek rakamlara ayırır. 14 Mart 2027 için biz {ourSteps} ({ourCard}) hesaplarız; yalnızca rakamların toplamı ise {digitSteps} ({digitCard}) sonucunu verir.',
      },
      {
        title: 'Farklı indirgeme kuralları',
        text: 'Bazıları geriye 1 ile 9 arasında tek bir rakam kalana kadar toplamaya devam eder, büyük toplamlardan rakamları toplamak yerine 22 çıkarır ya da 22’yi Deli olarak saymaz.',
      },
      {
        title: 'Farklı numaralandırma',
        text: 'Marsilya Tarotu’nda ve Thoth tarotunda Adalet VIII, Güç ise XI numaralıdır (Thoth destesinde bu kartların adı Ayar ve Şehvet’tir). Bu numaralarla hesaplayan biri, 8 ve 11’de diğer karta ulaşır.',
      },
      {
        title: 'Başka bir yıl, başka bir başlangıç',
        text: 'Doğum yılını da eklemek yıl kartını değil, doğum kartını verir. Bazıları ise yıl kartını ancak doğum gününden itibaren geçerli sayar; o güne kadar bir önceki yılın kartı geçerli kalır. Biz tam olarak senin seçtiğin yılla hesaplarız.',
      },
      {
        title: 'Herkes için yılın kartı',
        text: 'Bazı siteler yalnızca yılın rakamlarını toplar. Bu kart herkes için aynıdır; biz onu sana ayrıca “yılın kartı” olarak gösteriyoruz.',
      },
    ],
    note: 'Bu yöntemlerin hiçbiri diğerlerinden daha doğru değildir. Önemli olan tek bir yöntemde kalman; böylece yıl kartlarını yıllar içinde karşılaştırabilirsin.',
  },
  cards: [
    {
      questions: [
        'Bu yıl her şeyi önceden bilmeden neyi denemek istersin?',
        'Şimdiye kadar hangi kaygı seni öylece başlamaktan alıkoydu?',
        'Kendine hata yapma izni verseydin ne yapardın?',
      ],
      example:
        'Her çeyrek için daha önce hiç yapmadığın bir şey planla: bir kurs, tek başına bir günübirlik gezi, yeni bir hobi. Ardından kendinle ilgili ne öğrendiğini kısaca not al.',
    },
    {
      questions: [
        'Sana kolay geldiği hâlde neredeyse hiç kullanmadığın beceri hangisi?',
        'Gereken her şeye sahip olduğun hâlde hangi projeyi erteliyorsun?',
        'Bu hafta atabileceğin somut ilk adım nasıl görünüyor?',
      ],
      example:
        'Bir süredir aklında olan bir projeyi yaz ve altına ona şimdiden katabileceğin her şeyi sırala. Sonra ilk adım için takvimine sabit bir tarih koy.',
    },
    {
      questions: [
        'İç sesin seni en son ne zaman doğru yönlendirdi?',
        'Gerçekten ne istediğini duyabilmek için nerede daha fazla sessizliğe ihtiyacın var?',
        'Bu yıl hangi soruyu hemen cevaplamak yerine açık bırakabilirsin?',
      ],
      example:
        'Önemli kararlardan önce bir gün dur ve gerekçeleri toplamadan önce ilk sezgini yaz. Yılın sonunda bu sezginin sana kaç kez iyi yol gösterdiğine bak.',
    },
    {
      questions: [
        'Bu yıl neyi büyütmek istersin: kendinde mi, bir ilişkide mi, yoksa evinde mi?',
        'Başkaları için oradayken kendine ne kadar iyi bakıyorsun?',
        'Yalnızca başarmak yerine nerede daha çok keyif almaya izin verebilirsin?',
      ],
      example:
        'Yılın başında bir şey ek: bir saksı aromatik bitki, küçük bir çiçek tarhı ya da yaratıcı bir proje başlat ve ona düzenli olarak özen göster. Bunu yaparken hayatında şu an neyin bakıma ihtiyacı olduğunu kendine sor.',
    },
    {
      questions: [
        'Hayatının hangi alanı bu yıl daha fazla düzene ihtiyaç duyuyor?',
        'Neyin sorumluluğunu almaya hazırsın?',
        'Nerede daha net sınırlar çizmek istersin?',
      ],
      example:
        'Senin için önemli bir hedef için üç aşamalı basit bir plan yap ve bu aşamaları takvimine yaz. Her ay on dakikanı nerede durduğuna bakmaya ayır.',
    },
    {
      questions: [
        'Bu yıl hangi değerlerini daha bilinçli yaşamak istersin?',
        'Kimden öğrenmek istersin, peki sen kime bir şey öğretebilirsin?',
        'Hangi kural ya da alışkanlık sana gerçekten yardımcı oluyor, hangisini ise yalnızca başkalarından devraldın?',
      ],
      example:
        'Bu yıl derinleşmek istediğin bir konu seç ve ondan öğrenebileceğin bir kurs, bir kitap ya da bir kişi bul. Daha sonra öğrendiklerini başka birine aktar.',
    },
    {
      questions: [
        'Önünde, tüm kalbinle arkasında durmak istediğin hangi karar var?',
        'Hangi ilişkiler sana iyi geliyor, hangileri enerjini tüketiyor?',
        'Kararların nerede henüz değerlerinle örtüşmüyor?',
      ],
      example:
        'Bir seçimle karşılaştığında, her seçeneğin hangi değerini güçlendirdiğini yaz. Ayrıca her ay senin için önemli olan biriyle bilinçli olarak zaman geçir.',
    },
    {
      questions: [
        'Yıl sonuna kadar hangi hedefe ulaşmak istersin?',
        'İçindeki hangi güçler farklı yönlere çekiyor?',
        'Rüzgâr tersten estiğinde rotanda kalmana ne yardımcı oluyor?',
      ],
      example:
        'Yıl için net bir hedef belirle ve onu görebileceğin bir yere asacağın bir kâğıda yaz. Her pazar, önümüzdeki hafta seni ona yaklaştıracak bir adımı not et.',
    },
    {
      questions: [
        'Bu yıl hangi durumda daha sakin ve sabırlı tepki vermek istersin?',
        'Nerede kendine daha nazik davranabilirsin?',
        'İçinde, başkalarının belki henüz görmediği nasıl bir cesaret var?',
      ],
      example:
        'Bir şey canını sıktığında, cevap vermeden önce üç kez derin nefes al ve akşam konuşmanın nasıl geçtiğini not et. Birkaç hafta sonra sakin kalmanın ne kadar güç taşıdığını göreceksin.',
    },
    {
      questions: [
        'Gündelik hayatın gürültüsünü kıstığında senin için gerçekten önemli olan ne?',
        'Net düşünebilmek için ne kadar yalnız kalmaya ihtiyacın var?',
        'Uzun zamandır başkalarında aradığın hangi cevap belki de kendi içinde?',
      ],
      example:
        'Ayda bir kez yarım günü telefonsuz ve randevusuz bırak: bir yürüyüş, günlüğün ya da sadece sessizlik için. Ardından aklına gelen düşünceleri yaz.',
    },
    {
      questions: [
        'Hangi değişim yaklaşıyor ve onu nasıl karşılamak istersin?',
        'Ne senin elinde, neyi ise bırakabilirsin?',
        'Esnek kalırsan hangi fırsat açılabilir?',
      ],
      example:
        'Yılın başında hayatının hangi alanlarının değişmekte olduğunu yaz. Beklenmedik bir kapı açıldığında, ondan geçmek isteyip istemediğini bilinçli olarak kendine sor ve kararını not et.',
    },
    {
      questions: [
        'Bu yıl nerede kendine ve başkalarına karşı daha dürüst olmak istersin?',
        'Hangi açık meseleyi adil bir şekilde çözmek istersin?',
        'Davranışlarının hangi sonuçlarını daha bilinçli fark etmek istersin?',
      ],
      example:
        'Önemli bir karardan önce lehte ve aleyhte gerekçeleri yan yana yaz ve sonucun herkes için adil olup olmadığını kendine sor. Yıl içinde uzun süredir ertelediğin bir meseleyi çöz.',
    },
    {
      questions: [
        'Şu an nerede takıldın ve oraya farklı bir gözle baksan ne değişirdi?',
        'Kontrol etmek istesen bile neyi bırakabilirsin?',
        'Ne için durup bir mola vermeye değer?',
      ],
      example:
        'Kendini sıkışmış hissettiğinde, durumu başka birinin gözünden anlat: bir arkadaşının, bir iş arkadaşının ya da daha yaşlı hâlinin. Yeni bir bakış açısı çoğu zaman gözden kaçırdığın bir yolu gösterir.',
    },
    {
      questions: [
        'Yeniye yer açılması için bu yıl ne sona erebilir?',
        'Artık sana iyi gelmediği hâlde neye tutunuyorsun?',
        'Bir vedayı bilinçli olarak nasıl şekillendirmek istersin?',
      ],
      example:
        'Yılın başında artık ihtiyaç duymadığın alışkanlıkların, eşyaların ya da yükümlülüklerin bir listesini yap ve her ay bunlardan birine veda et. Yerine neyin geldiğini not et.',
    },
    {
      questions: [
        'Şu an nerede doğru ölçüyü kaçırıyorsun: fazlası mı var, eksiği mi?',
        'Hayatındaki hangi zıtlıkları daha iyi bir araya getirmek istersin?',
        'Hiçbir şeyi zorlamadığında neler yolunda gidiyor?',
      ],
      example:
        'Dengenin bozulduğu bir alan seç, örneğin iş ve dinlenme, ve onu küçük adımlarla değiştir; mesela her hafta kendine yarım saat daha fazla mola vererek. Bunun ruh hâline nasıl yansıdığını gözlemle.',
    },
    {
      questions: [
        'Hangi alışkanlık ya da bağımlılık seni istediğinden daha sıkı tutuyor?',
        'Aslında hayır demek isterken nerede evet diyorsun?',
        'Kendine daha fazla özgürlük tanısan ne değişirdi?',
      ],
      example:
        'Seni rahatsız eden bir alışkanlık seç, örneğin bitmeyen ekran kaydırma, ve bir hafta boyunca ne zaman ortaya çıktığını gözlemle. Sonra o anlarda onun yerine sana gerçekten iyi gelen bir şey koy.',
    },
    {
      questions: [
        'Hayatında ne çürük bir zemin üzerinde duruyor?',
        'Henüz yüksek sesle söylemesen de hangi gerçeği şimdiden hissediyorsun?',
        'Bir sarsıntının ardından neyi daha yeni ve daha dürüst biçimde yeniden kurmak istersin?',
      ],
      example:
        'Beklenmedik bir şey olduğunda, çözüm aramadan önce bunun neyi gün yüzüne çıkardığını yaz. Sonra bu daha dürüst temel üzerinde neye yeniden başlamak istediğini kendine sor.',
    },
    {
      questions: [
        'Dürüst olmak gerekirse, bu yıl neyi umuyorsun?',
        'Zor bir dönemin ardından yeniden güven bulmana ne yardımcı oluyor?',
        'Hangi hedef sana yol gösteren bir yıldız olabilir?',
      ],
      example:
        'Yılın başında kendine bu yıldan ne umduğunu anlatan bir mektup yaz ve onu yazın ve yıl sonunda yeniden oku. Arada düzenli olarak sana güç veren bir şey yap, örneğin doğada vakit geçir.',
    },
    {
      questions: [
        'Şu an hangi korkular kararlarını etkiliyor?',
        'Henüz adını koyamadan neyi seziyorsun?',
        'Aceleci davranmadan belirsizlikle nasıl yaşayabilirsin?',
      ],
      example:
        'Bir rüya ya da ruh hâli günlüğü tut ve her sabah birkaç dakika aklını meşgul eden şeyleri yaz. Bir şey seni tedirgin ettiğinde, karar vermeden önce güvendiğin biriyle konuş.',
    },
    {
      questions: [
        'Sana gerçek bir neşe veren ne ve yılına bundan nasıl daha fazla katabilirsin?',
        'Bu yıl ne için görünür olmak istersin?',
        'Başarını ve sıcaklığını kiminle paylaşmak istersin?',
      ],
      example:
        'Seni mutlu eden küçük şeylerin bir listesini yap ve her hafta en az birini programına koy. Ayrıca küçükler de dahil her başarını, senin için önemli olan insanlarla bilinçli olarak kutla.',
    },
    {
      questions: [
        'Bu yıl hangi içsel çağrının peşinden gitmek istersin?',
        'Son yıllarda öğrendiğin hangi şeyi şimdi kullanabilirsin?',
        'Kendinle ilgili hangi eski hikâyeyi geride bırakabilirsin?',
      ],
      example:
        'Yılın başında bir muhasebe yap: Son yıllarda seni neyin şekillendirdiğini ve bundan ne aldığını yaz. Sonra uzun zamandır ertelediğin bir kararı seç ve yılın ortasına kadar onu ver.',
    },
    {
      questions: [
        'Bu yıl hangi bölümü kapatmak istersin?',
        'Neye gururla dönüp bakabilirsin?',
        'Bu döngü kapandığında sırada neye başlamak istersin?',
      ],
      example:
        'Uzun zamandır neredeyse bitmiş duran bir işi tamamla ve bu bitişi bilinçli olarak kutla. Ardından o işin başından bu yana ne kadar yol kat ettiğini yaz.',
    },
  ],
}
