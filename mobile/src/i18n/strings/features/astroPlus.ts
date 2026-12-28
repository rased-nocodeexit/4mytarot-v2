import { defineStrings } from './define';

/**
 * Milestone 5 parity on the astrology screens: the life-area switch and the premium personal
 * text of the horoscope screen, signs chosen by hand (astro profile, birth data screen) and the
 * zodiac wheel. `web` holds the website's own texts (src/core/i18n/translations: the horoscope
 * page's personal and premium boxes, the astro profile's manual mode); the rest is written for
 * the app.
 */
export const astroPlus = defineStrings({
  en: {
    horoscope: {
      allAreas: 'All areas',
      areaNote: "Today's text, with this week's Moon and card.",
      viewLabel: 'Personal or general horoscope',
      personal: 'Personal',
      general: 'General',
    },
    signs: {
      fromBirth: 'From your birth data',
      chosen: 'Chosen by you',
      chooseTitle: 'Choose your signs',
      chooseText: 'No birth data at hand? Pick your sun, moon and rising sign yourself. Signs you choose come before calculated ones.',
      emptyText: 'Add your date of birth, or choose your signs yourself.',
      autoReplaces: 'When you save, your sun and moon sign are calculated from these data again and replace the signs you chose.',
      needSun: 'Choose at least your sun sign.',
      clear: 'Remove chosen signs',
      edit: 'Change signs',
    },
    wheel: {
      title: 'Your zodiac wheel',
      text: 'Your signs in the circle of the twelve signs, coloured by element. Tap a sign to see it.',
      a11y: 'Zodiac wheel with your signs: {signs}',
    },
    web: {
      personalized: { title: 'Your Personal Daily Horoscope', subtitle: 'Based on your sun and moon signs' },
      premium: {
        title: 'Personalized Premium Horoscopes',
        description: 'Get tailored horoscopes every day, based on your exact birth date and your sun and moon signs.',
        cta: 'Discover Premium',
      },
      refresh: 'Refresh',
      astroProfile: {
        autoCalculate: 'Calculate automatically',
        manualSelect: 'Select manually',
        manualNote: 'You can change your signs at any time',
        noSelection: 'Not selected',
        saved: 'Astro profile saved',
        savedDescription: 'Your signs will be used for future readings',
      },
    },
  },
  de: {
    horoscope: {
      allAreas: 'Alle Bereiche',
      areaNote: 'Der Text von heute, dazu Mond und Karte dieser Woche.',
      viewLabel: 'Persönliches oder allgemeines Horoskop',
      personal: 'Persönlich',
      general: 'Allgemein',
    },
    signs: {
      fromBirth: 'Aus deinen Geburtsdaten',
      chosen: 'Von dir gewählt',
      chooseTitle: 'Zeichen selbst wählen',
      chooseText: 'Keine Geburtsdaten zur Hand? Wähle Sonnen-, Mond- und Aszendentenzeichen selbst. Gewählte Zeichen gehen berechneten vor.',
      emptyText: 'Trage dein Geburtsdatum ein oder wähle deine Zeichen selbst.',
      autoReplaces: 'Beim Speichern werden Sonnen- und Mondzeichen wieder aus diesen Daten berechnet und ersetzen die gewählten Zeichen.',
      needSun: 'Wähle mindestens dein Sonnenzeichen.',
      clear: 'Gewählte Zeichen entfernen',
      edit: 'Zeichen ändern',
    },
    wheel: {
      title: 'Dein Tierkreis',
      text: 'Deine Zeichen im Kreis der zwölf Zeichen, nach Element gefärbt. Tippe auf ein Zeichen, um es zu sehen.',
      a11y: 'Tierkreis mit deinen Zeichen: {signs}',
    },
    web: {
      personalized: { title: 'Dein persönliches Tageshoroskop', subtitle: 'Basierend auf deinem Sonnen- und Mondzeichen' },
      premium: {
        title: 'Personalisierte Premium-Horoskope',
        description: 'Erhalte täglich maßgeschneiderte Horoskope basierend auf deinem exakten Geburtsdatum, Sonnen- und Mondzeichen.',
        cta: 'Premium entdecken',
      },
      refresh: 'Aktualisieren',
      astroProfile: {
        autoCalculate: 'Automatisch berechnen',
        manualSelect: 'Manuell wählen',
        manualNote: 'Du kannst deine Zeichen jederzeit ändern',
        noSelection: 'Nicht ausgewählt',
        saved: 'Astro-Profil gespeichert',
        savedDescription: 'Deine Zeichen werden für zukünftige Legungen verwendet',
      },
    },
  },
  es: {
    horoscope: {
      allAreas: 'Todas las áreas',
      areaNote: 'El texto de hoy, con la Luna y la carta de esta semana.',
      viewLabel: 'Horóscopo personal o general',
      personal: 'Personal',
      general: 'General',
    },
    signs: {
      fromBirth: 'De tus datos de nacimiento',
      chosen: 'Elegido por ti',
      chooseTitle: 'Elige tus signos',
      chooseText: '¿No tienes tus datos de nacimiento a mano? Elige tú tu signo solar, lunar y ascendente. Los signos elegidos tienen prioridad sobre los calculados.',
      emptyText: 'Añade tu fecha de nacimiento o elige tus signos tú.',
      autoReplaces: 'Al guardar, tu signo solar y lunar se calculan de nuevo a partir de estos datos y sustituyen a los signos elegidos.',
      needSun: 'Elige al menos tu signo solar.',
      clear: 'Quitar los signos elegidos',
      edit: 'Cambiar signos',
    },
    wheel: {
      title: 'Tu rueda zodiacal',
      text: 'Tus signos en el círculo de los doce signos, coloreados por elemento. Toca un signo para verlo.',
      a11y: 'Rueda zodiacal con tus signos: {signs}',
    },
    web: {
      personalized: { title: 'Tu horóscopo diario personal', subtitle: 'Basado en tus signos solar y lunar' },
      premium: {
        title: 'Horóscopos Premium personalizados',
        description: 'Recibe horóscopos diarios personalizados según tu fecha de nacimiento exacta y tus signos solar y lunar.',
        cta: 'Descubrir Premium',
      },
      refresh: 'Actualizar',
      astroProfile: {
        autoCalculate: 'Calcular automáticamente',
        manualSelect: 'Seleccionar manualmente',
        manualNote: 'Puedes cambiar tus signos en cualquier momento',
        noSelection: 'No seleccionado',
        saved: 'Perfil astrológico guardado',
        savedDescription: 'Tus signos se usarán en tus próximas lecturas',
      },
    },
  },
  fr: {
    horoscope: {
      allAreas: 'Tous les domaines',
      areaNote: 'Le texte du jour, avec la Lune et la carte de la semaine.',
      viewLabel: 'Horoscope personnel ou général',
      personal: 'Personnel',
      general: 'Général',
    },
    signs: {
      fromBirth: 'Issu de tes données de naissance',
      chosen: 'Choisi par toi',
      chooseTitle: 'Choisis tes signes',
      chooseText: 'Pas de données de naissance sous la main ? Choisis toi-même ton signe solaire, ton signe lunaire et ton ascendant. Les signes choisis passent avant les signes calculés.',
      emptyText: 'Ajoute ta date de naissance ou choisis tes signes toi-même.',
      autoReplaces: "À l'enregistrement, ton signe solaire et ton signe lunaire sont recalculés à partir de ces données et remplacent les signes choisis.",
      needSun: 'Choisis au moins ton signe solaire.',
      clear: 'Retirer les signes choisis',
      edit: 'Modifier les signes',
    },
    wheel: {
      title: 'Ta roue du zodiaque',
      text: "Tes signes dans le cercle des douze signes, colorés selon l'élément. Touche un signe pour le voir.",
      a11y: 'Roue du zodiaque avec tes signes : {signs}',
    },
    web: {
      personalized: { title: 'Ton horoscope du jour personnalisé', subtitle: 'Basé sur ton signe solaire et ton signe lunaire' },
      premium: {
        title: 'Horoscopes Premium personnalisés',
        description: 'Reçois chaque jour un horoscope adapté à ta date de naissance exacte, à ton signe solaire et à ton signe lunaire.',
        cta: 'Découvrir Premium',
      },
      refresh: 'Actualiser',
      astroProfile: {
        autoCalculate: 'Calculer automatiquement',
        manualSelect: 'Choisir manuellement',
        manualNote: 'Tu peux modifier tes signes à tout moment',
        noSelection: 'Non sélectionné',
        saved: 'Profil astrologique enregistré',
        savedDescription: 'Tes signes seront pris en compte dans tes prochains tirages',
      },
    },
  },
  it: {
    horoscope: {
      allAreas: 'Tutte le aree',
      areaNote: 'Il testo di oggi, con la Luna e la carta di questa settimana.',
      viewLabel: 'Oroscopo personale o generale',
      personal: 'Personale',
      general: 'Generale',
    },
    signs: {
      fromBirth: 'Dai tuoi dati di nascita',
      chosen: 'Scelto da te',
      chooseTitle: 'Scegli i tuoi segni',
      chooseText: 'Non hai a portata di mano i dati di nascita? Scegli tu segno solare, lunare e ascendente. I segni scelti hanno la precedenza su quelli calcolati.',
      emptyText: 'Aggiungi la tua data di nascita o scegli tu i tuoi segni.',
      autoReplaces: 'Al salvataggio, segno solare e lunare vengono ricalcolati da questi dati e sostituiscono i segni scelti.',
      needSun: 'Scegli almeno il tuo segno solare.',
      clear: 'Rimuovi i segni scelti',
      edit: 'Cambia segni',
    },
    wheel: {
      title: 'La tua ruota zodiacale',
      text: 'I tuoi segni nel cerchio dei dodici segni, colorati per elemento. Tocca un segno per vederlo.',
      a11y: 'Ruota zodiacale con i tuoi segni: {signs}',
    },
    web: {
      personalized: { title: 'Il tuo oroscopo del giorno personale', subtitle: 'Basato sui tuoi segni solare e lunare' },
      premium: {
        title: 'Oroscopi Premium personalizzati',
        description: 'Ricevi oroscopi giornalieri personalizzati in base alla tua data di nascita esatta e ai tuoi segni solare e lunare.',
        cta: 'Scopri Premium',
      },
      refresh: 'Aggiorna',
      astroProfile: {
        autoCalculate: 'Calcola automaticamente',
        manualSelect: 'Seleziona manualmente',
        manualNote: 'Puoi modificare i tuoi segni in qualsiasi momento',
        noSelection: 'Non selezionato',
        saved: 'Profilo astrologico salvato',
        savedDescription: 'I tuoi segni verranno usati nelle prossime letture',
      },
    },
  },
  tr: {
    horoscope: {
      allAreas: 'Tüm alanlar',
      areaNote: 'Bugünün metni, bu haftanın Ay’ı ve kartıyla birlikte.',
      viewLabel: 'Kişisel ya da genel burç yorumu',
      personal: 'Kişisel',
      general: 'Genel',
    },
    signs: {
      fromBirth: 'Doğum bilgilerinden',
      chosen: 'Senin seçimin',
      chooseTitle: 'Burçlarını seç',
      chooseText: 'Doğum bilgilerin elinde değil mi? Güneş, Ay ve yükselen burcunu kendin seç. Seçtiğin burçlar hesaplananlardan önce gelir.',
      emptyText: 'Doğum tarihini ekle ya da burçlarını kendin seç.',
      autoReplaces: 'Kaydettiğinde Güneş ve Ay burcun bu bilgilerden yeniden hesaplanır ve seçtiğin burçların yerini alır.',
      needSun: 'En azından Güneş burcunu seç.',
      clear: 'Seçilen burçları kaldır',
      edit: 'Burçları değiştir',
    },
    wheel: {
      title: 'Burç çemberin',
      text: 'Burçların, on iki burcun çemberinde, elemente göre renklendirilmiş. Görmek için bir burca dokun.',
      a11y: 'Burçlarınla burç çemberi: {signs}',
    },
    web: {
      personalized: { title: 'Kişisel Günlük Burç Yorumun', subtitle: 'Güneş ve Ay burcuna göre' },
      premium: {
        title: 'Sana Özel Premium Burç Yorumları',
        description: 'Doğum tarihine, Güneş ve Ay burcuna göre her gün sana özel burç yorumları al.',
        cta: "Premium'u Keşfet",
      },
      refresh: 'Yenile',
      astroProfile: {
        autoCalculate: 'Otomatik hesapla',
        manualSelect: 'Manuel seç',
        manualNote: 'Burçlarını istediğin zaman değiştirebilirsin',
        noSelection: 'Seçilmedi',
        saved: 'Astro profil kaydedildi',
        savedDescription: 'Burçların gelecekteki açılımlar için kullanılacak',
      },
    },
  },
});
