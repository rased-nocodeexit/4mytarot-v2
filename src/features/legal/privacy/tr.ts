import type { PrivacyExtra } from './types'

export const tr: PrivacyExtra = {
  address: ['Sägeweg 9', '2545 Selzach', 'İsviçre'],
  enteredItems: [
    'Kayıt sırasında hesap bilgileri: e-posta adresi, görünen ad ve şifren (yalnızca güvenli bir hash olarak saklanır, asla düz metin olarak değil)',
    'Bültene veya günlük burç yorumuna abone olursan e-posta adresin',
  ],
  legalBases: {
    title: 'Hukuki dayanaklar',
    intro: 'Verilerini GDPR (AB Genel Veri Koruma Tüzüğü) md. 6/1 kapsamında aşağıdaki hukuki dayanaklara göre işliyoruz:',
    items: [
      'Rıza (a bendi): Analiz ve pazarlama çerezleri, bülten ve e-postayla günlük burç yorumu. Rızanı istediğin zaman ileriye dönük olarak geri alabilirsin.',
      'Sözleşme (b bendi): Kullanıcı hesabı, abonelikler, satın almalar ve okumalarının oluşturulması.',
      'Hukuki yükümlülük (c bendi): Muhasebe ve ödeme belgelerinin saklanması.',
      'Meşru menfaat (f bendi): Web sitesinin güvenli ve istikrarlı şekilde işletilmesi, kötüye kullanıma karşı koruma ve sunucu kayıtları.',
    ],
    swiss: "İsviçre'deki kişiler için ayrıca İsviçre Federal Veri Koruma Kanunu (FADP/nDSG) geçerlidir.",
  },
  providers: [
    {
      name: 'Barındırma – Hostinger International Ltd. (Kıbrıs)',
      text: "Web sitesi ve veritabanı, AB'deki bir veri merkezinde kiralanan bir sunucuda çalışır. E-postaları harici bir gönderim hizmeti kullanmadan bu sunucu üzerinden kendimiz göndeririz.",
    },
    {
      name: 'Ödemeler – Stripe Payments Europe Ltd. (İrlanda)',
      text: "Abonelikleri ve satın almaları Stripe yürütür. Ödeme bilgilerini (ör. kart numarası, Google Pay veya Apple Pay) doğrudan Stripe'a girersin; biz yalnızca ödeme durumunu, tutarı, para birimini ve bir müşteri kimliğini (ID) alırız.",
    },
    {
      name: 'Yapay zekâ ile oluşturulan metinler – Google (Gemini API), Google Ireland Ltd. / Google LLC',
      text: 'Kişisel okumalar ve burç yorumları için gerekli bilgileri – sorunu, çekilen kartları ve belirttiysen doğum bilgilerini – metni oluşturan yapay zekâ hizmetine göndeririz. Adın ve e-posta adresin bu sırada iletilmez.',
    },
    {
      name: 'Web analizi – Google Tag Manager ve Google Analytics 4, Google Ireland Ltd.',
      text: 'Yalnızca analiz çerezlerine onay vermen hâlinde. Google Analytics 4 sadece Google Tag Manager üzerinden çalışır. Onay vermezsen Google Consent Mode etkindir: Analiz çerezi yerleştirilmez ve Google yalnızca çerezsiz, toplu ve kimlik içermeyen sinyaller alır.',
    },
    {
      name: "ChatGPT'deki reklamların ölçümü – OpenAI Measurement Pixel ve Conversions API, OpenAI OpCo, LLC (ABD)",
      text: "Yalnızca pazarlama çerezlerine onay vermen hâlinde. Piksel, rastgele bir tarayıcı kimliğini (__obref çerezi) ve – bize ChatGPT'deki bir reklam üzerinden gelirsen – o reklamın tıklama kimliğini (__oppref) saklar. Bir abonelik başlatırsan, tarayıcın ve sunucumuz aynı olayı aynı olay kimliğiyle OpenAI'ye bildirir (abonelik türü, tutar, para birimi, sayfa URL'si ve bu iki kimlik); böylece olay yalnızca bir kez sayılır. Adını, e-posta adresini veya tarot açılımlarının içeriğini iletmeyiz. Onay vermezsen ne piksel yüklenir ne de sunucudan bir olay gönderilir.",
    },
    {
      name: 'Yer arama – Nominatim, OpenStreetMap Foundation (Birleşik Krallık)',
      text: "Yükselen burcun veya astro profilin için bir doğum yeri girersen, tarayıcın koordinatları belirlemek için yer adını Nominatim'e gönderir. Bu sırada hizmet IP adresini görür.",
    },
    {
      name: 'Şifre kontrolü – Pwned Passwords (Have I Been Pwned)',
      text: 'Bir şifre belirlediğinde, bu şifrenin bilinen veri sızıntılarında geçip geçmediğini kontrol ederiz. Yalnızca bir hash değerinin ilk beş karakteri iletilir, şifrenin kendisi asla iletilmez.',
    },
  ],
  cookies: {
    categoriesTitle: 'Çerez kategorileri',
    categories: [
      {
        name: 'Gerekli',
        text: 'Oturum açma ve oturum, çerez seçiminin saklanması (4mytarot_cookie_consent, 12 ay) ve ödeme işlemleri. Bu çerezler her zaman etkindir.',
      },
      {
        name: 'Analiz',
        text: 'Google Tag Manager üzerinden Google Analytics 4 (_ga ve _ga_* çerezleri, 2 yıla kadar). Yalnızca onay vermen hâlinde.',
      },
      {
        name: 'Pazarlama',
        text: "ChatGPT'deki reklamlar için OpenAI Measurement Pixel (__oppref ve __obref çerezleri) ve buna bağlı Conversions API. Yalnızca onay vermen hâlinde.",
      },
    ],
    consentText:
      'İlk ziyaretinde onayını isteriz. Seçimini istediğin zaman alt bilgideki “Çerez Ayarları” bağlantısı üzerinden değiştirebilir veya geri alabilirsin; geri alma ileriye dönük olarak geçerlidir.',
  },
  transfers: {
    title: 'Üçüncü ülkelere veri aktarımı',
    text: "Bazı hizmet sağlayıcılar (Google, Stripe, OpenAI) verileri ABD'ye de aktarabilir. Bu aktarımların dayanağı, sağlayıcı sertifikalı olduğu ölçüde AB-ABD Veri Gizliliği Çerçevesi (EU-US Data Privacy Framework) veya İsviçre-ABD Veri Gizliliği Çerçevesi (Swiss-US Data Privacy Framework) ile Avrupa Komisyonu'nun standart sözleşme maddeleridir.",
  },
  retention: {
    title: 'Saklama süresi',
    items: [
      'Hesap bilgileri: Hesabını silene kadar.',
      'Ödeme ve muhasebe belgeleri: 10 yıl (yasal saklama yükümlülüğü).',
      'Sunucu kayıtları: 14 gün.',
      'Çerez seçimin: 12 ay.',
      'Bülten ve günlük burç yorumu: Abonelikten çıkana kadar.',
      'İletişim talepleri: İşlenmeleri için gerekli olduğu sürece.',
    ],
  },
  complaintRight:
    "Şikâyet hakkı: Bir veri koruma denetim makamına şikâyette bulunabilirsin – İsviçre'de Federal Veri Koruma ve Bilgi Komiseri'ne (FDPIC), AB'de ise ikamet ettiğin ülkenin makamına.",
}
