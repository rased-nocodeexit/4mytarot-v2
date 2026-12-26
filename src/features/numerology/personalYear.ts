/**
 * The personal year (numerology): day + month of birth + the calendar year, reduced to 1–9. A
 * section of the life path page, written per language. {year}, {n}, {calc} and {result} are
 * filled in by fillPersonalYear; the numbers themselves are always computed.
 */
import { rootNumber } from '@core/utils/lifePath'
import type { Locale } from '@/routes/locales'

export { personalYearCalc } from './personalYearCalc'

export interface PersonalYearCopy {
  title: string
  /** Calculator: button and the line above the result. */
  submit: string
  yours: string
  intro: string
  /** Worked example for a birthday on 14 March: {calc} and {result}. */
  example: string
  /** "Persönliche Jahreszahl {n}" */
  heading: string
  /** Quick lookup: {n} is the digit sum of day + month that leads to this number in {year}. */
  lookup: string
  /** Index 0 = personal year 1. */
  numbers: readonly string[]
}

export const PERSONAL_YEAR: Record<Locale, PersonalYearCopy> = {
  de: {
    title: 'Persönliche Jahreszahl {year} berechnen',
    submit: 'Jahreszahl berechnen',
    yours: 'Deine Zahl für {year}',
    intro:
      'Die Lebenszahl bleibt ein Leben lang gleich, die persönliche Jahreszahl wechselt jedes Jahr. Zähle Geburtstag, Geburtsmonat und {year} zusammen und bilde die Quersumme, bis eine Zahl von 1 bis 9 übrig ist. Dein Geburtsjahr spielt dabei keine Rolle, und 11 oder 22 werden hier weiter verkürzt.',
    example: 'Beispiel, geboren am 14. März: {calc}. Die persönliche Jahreszahl für {year} ist also {result}.',
    heading: 'Persönliche Jahreszahl {n}',
    lookup: 'Gilt {year}, wenn Tag + Monat die Quersumme {n} ergeben.',
    numbers: [
      'Neuanfang. Was du jetzt beginnst, prägt die nächsten neun Jahre. Fang lieber eine Sache richtig an als fünf nebenbei.',
      'Zusammenarbeit und Geduld. Beziehungen, Verträge und Absprachen brauchen Zeit. Vieles wächst, ohne dass man es schon sieht.',
      'Ausdruck und Kontakte. Gut zum Schreiben, Präsentieren und Leutetreffen. Pass auf, dass du dich nicht verzettelst.',
      'Aufbau. Ein Arbeitsjahr für Finanzen, Wohnung, Gesundheit und Routinen. Weniger aufregend, dafür trägt es lange.',
      'Veränderung. Reisen, Umzug, neue Aufgaben: Die Mitte des Zyklus lockert, was zu eng geworden ist. Lass Platz im Kalender.',
      'Familie und Verantwortung. Zuhause, Partnerschaft und Pflege rücken nach vorn. Kläre, was du gern gibst und was dir zu viel ist.',
      'Rückzug und Klärung. Zeit für Weiterbildung, Ruhe und ehrliche Fragen. Große Schritte nach außen können warten.',
      'Ergebnisse. Geld, Beruf und Verhandlungen: Jetzt zeigt sich, was die Vorarbeit wert war. Sprich über dein Gehalt.',
      'Abschluss. Beenden, verschenken, vergeben, aufräumen. Was du dieses Jahr loslässt, musst du ins nächste Jahr 1 nicht mitnehmen.',
    ],
  },
  en: {
    title: 'Personal year {year} calculator',
    submit: 'Calculate personal year',
    yours: 'Your number for {year}',
    intro:
      'Your life path number stays the same for life; your personal year changes. Add your day of birth, your month of birth and {year}, then add up the digits until one number from 1 to 9 is left. Your year of birth plays no part, and 11 or 22 are reduced further here.',
    example: 'Example, born on 14 March: {calc}. So {year} is a personal year {result}.',
    heading: 'Personal year {n}',
    lookup: 'Yours in {year} if the digits of day + month reduce to {n}.',
    numbers: [
      'A new start. What you begin now shapes the next nine years. Start one thing properly rather than five on the side.',
      'Cooperation and patience. Relationships, contracts and agreements take time. A lot is growing before you can see it.',
      'Expression and contacts. Good for writing, presenting and meeting people. Watch that you do not spread yourself too thin.',
      'Building. A working year for finances, home, health and routines. Less exciting, but it holds for a long time.',
      'Change. Travel, a move, new tasks: the middle of the cycle loosens what has become too tight. Leave gaps in your calendar.',
      'Family and responsibility. Home, partnership and care move to the front. Work out what you give gladly and what is too much.',
      'Retreat and clarity. Time for study, quiet and honest questions. Big public steps can wait.',
      'Results. Money, career and negotiations: now you see what the groundwork was worth. Talk about your salary.',
      'Completion. Finish, give away, forgive, clear out. What you let go of this year does not have to come with you into the next year 1.',
    ],
  },
  es: {
    title: 'Calcula tu año personal {year}',
    submit: 'Calcular año personal',
    yours: 'Tu número para {year}',
    intro:
      'El número de vida no cambia nunca; el año personal, sí. Suma tu día de nacimiento, tu mes de nacimiento y {year}, y reduce las cifras hasta que quede un número del 1 al 9. Tu año de nacimiento no cuenta, y aquí el 11 y el 22 también se reducen.',
    example: 'Ejemplo, nacimiento el 14 de marzo: {calc}. Así, {year} es un año personal {result}.',
    heading: 'Año personal {n}',
    lookup: 'Es el tuyo en {year} si las cifras de día + mes se reducen a {n}.',
    numbers: [
      'Comienzo. Lo que empieces ahora marca los próximos nueve años. Mejor una cosa bien empezada que cinco a medias.',
      'Colaboración y paciencia. Las relaciones, los contratos y los acuerdos piden tiempo. Mucho crece antes de que se vea.',
      'Expresión y contactos. Buen año para escribir, presentar ideas y conocer gente. Cuidado con dispersarte.',
      'Construcción. Un año de trabajo para las finanzas, la casa, la salud y las rutinas. Menos emocionante, pero dura.',
      'Cambio. Viajes, mudanza, nuevas tareas: la mitad del ciclo afloja lo que se había quedado estrecho. Deja huecos en la agenda.',
      'Familia y responsabilidad. El hogar, la pareja y los cuidados pasan a primer plano. Aclara qué das con gusto y qué te supera.',
      'Retiro y claridad. Tiempo para estudiar, descansar y hacerte preguntas sinceras. Los grandes pasos hacia fuera pueden esperar.',
      'Resultados. Dinero, trabajo y negociaciones: ahora se ve lo que valía el trabajo previo. Habla de tu sueldo.',
      'Cierre. Terminar, regalar, perdonar, ordenar. Lo que sueltes este año no tendrás que llevarlo a tu próximo año 1.',
    ],
  },
  fr: {
    title: 'Calculer ton année personnelle {year}',
    submit: 'Calculer mon année',
    yours: 'Ton nombre pour {year}',
    intro:
      'Le chemin de vie reste le même toute la vie, l’année personnelle change. Additionne ton jour de naissance, ton mois de naissance et {year}, puis réduis les chiffres jusqu’à obtenir un nombre de 1 à 9. Ton année de naissance ne compte pas, et 11 ou 22 sont ici réduits eux aussi.',
    example: 'Exemple, naissance le 14 mars\u00a0: {calc}. {year} est donc une année personnelle {result}.',
    heading: 'Année personnelle {n}',
    lookup: 'C’est la tienne en {year} si les chiffres de jour + mois se réduisent à {n}.',
    numbers: [
      'Nouveau départ. Ce que tu commences maintenant marque les neuf prochaines années. Mieux vaut une chose bien lancée que cinq à moitié.',
      'Coopération et patience. Relations, contrats et accords demandent du temps. Beaucoup de choses poussent avant d’être visibles.',
      'Expression et contacts. Une bonne année pour écrire, présenter et rencontrer du monde. Attention à ne pas t’éparpiller.',
      'Construction. Une année de travail pour les finances, le logement, la santé et les habitudes. Moins excitant, mais durable.',
      'Changement. Voyages, déménagement, nouvelles missions\u00a0: le milieu du cycle desserre ce qui était devenu trop étroit. Garde de la place dans ton agenda.',
      'Famille et responsabilité. Le foyer, le couple et le soin des autres passent au premier plan. Clarifie ce que tu donnes volontiers et ce qui te pèse.',
      'Retrait et clarté. Du temps pour apprendre, te reposer et te poser de vraies questions. Les grands pas vers l’extérieur peuvent attendre.',
      'Résultats. Argent, travail et négociations\u00a0: tu vois maintenant ce que valait le travail de fond. Parle de ton salaire.',
      'Conclusion. Terminer, donner, pardonner, trier. Ce que tu lâches cette année n’aura pas à te suivre dans ta prochaine année 1.',
    ],
  },
  it: {
    title: 'Calcola il tuo anno personale {year}',
    submit: 'Calcola l’anno personale',
    yours: 'Il tuo numero per il {year}',
    intro:
      'Il numero del destino resta lo stesso per tutta la vita, l’anno personale cambia. Somma il giorno di nascita, il mese di nascita e {year}, poi riduci le cifre finché resta un numero da 1 a 9. L’anno di nascita non conta, e qui anche 11 e 22 si riducono.',
    example: 'Esempio, nascita il 14 marzo: {calc}. Il {year} è quindi un anno personale {result}.',
    heading: 'Anno personale {n}',
    lookup: 'È il tuo nel {year} se le cifre di giorno + mese si riducono a {n}.',
    numbers: [
      'Inizio. Quello che cominci ora segna i prossimi nove anni. Meglio una cosa avviata bene che cinque a metà.',
      'Collaborazione e pazienza. Relazioni, contratti e accordi chiedono tempo. Molto cresce prima che si veda.',
      'Espressione e contatti. Un buon anno per scrivere, presentare idee e conoscere gente. Attenzione a non disperderti.',
      'Costruzione. Un anno di lavoro per finanze, casa, salute e abitudini. Meno emozionante, ma dura nel tempo.',
      'Cambiamento. Viaggi, traslochi, nuovi incarichi: la metà del ciclo allenta ciò che era diventato stretto. Lascia spazio in agenda.',
      'Famiglia e responsabilità. Casa, coppia e cura passano in primo piano. Chiarisci che cosa dai volentieri e che cosa è troppo.',
      'Ritiro e chiarezza. Tempo per studiare, riposare e farti domande sincere. I grandi passi verso l’esterno possono aspettare.',
      'Risultati. Denaro, lavoro e trattative: ora si vede quanto valeva il lavoro di preparazione. Parla del tuo stipendio.',
      'Conclusione. Finire, regalare, perdonare, fare ordine. Ciò che lasci andare quest’anno non dovrai portarlo nel prossimo anno 1.',
    ],
  },
  tr: {
    title: '{year} kişisel yıl sayını hesapla',
    submit: 'Kişisel yılı hesapla',
    yours: '{year} için sayın',
    intro:
      'Yaşam yolu sayın ömür boyu aynı kalır, kişisel yılın ise her yıl değişir. Doğduğun günü, doğduğun ayı ve {year} sayısını topla; 1 ile 9 arasında tek bir sayı kalana kadar rakamları toplamaya devam et. Doğum yılın hesaba girmez, burada 11 ve 22 de sadeleştirilir.',
    example: 'Örnek, 14 Mart doğumlu biri: {calc}. Yani {year}, kişisel yıl {result} olur.',
    heading: 'Kişisel yıl {n}',
    lookup: 'Gün + ay rakamlarının toplamı {n} sayısına iniyorsa {year} yılın bu.',
    numbers: [
      'Yeni başlangıç. Şimdi başladığın şey önündeki dokuz yılı etkiler. Beş işe yarım yamalak girmektense birine düzgünce başla.',
      'İş birliği ve sabır. İlişkiler, sözleşmeler ve anlaşmalar zaman ister. Pek çok şey daha görünmeden büyür.',
      'İfade ve çevre. Yazmak, sunum yapmak ve insanlarla tanışmak için iyi bir yıl. Dağılmamaya dikkat et.',
      'İnşa. Para, ev, sağlık ve alışkanlıklar için bir çalışma yılı. Daha az heyecanlı, ama kalıcı.',
      'Değişim. Yolculuk, taşınma, yeni görevler: Döngünün ortası, dar gelen şeyleri gevşetir. Takviminde boşluk bırak.',
      'Aile ve sorumluluk. Ev, ilişki ve bakım öne çıkar. Neyi severek verdiğini, neyin fazla geldiğini netleştir.',
      'İçe dönüş ve netlik. Öğrenmek, dinlenmek ve kendine dürüst sorular sormak için zaman. Dışa dönük büyük adımlar bekleyebilir.',
      'Sonuçlar. Para, iş ve pazarlıklar: Önceki emeğin karşılığı şimdi görünür. Maaşını konuş.',
      'Tamamlama. Bitirmek, vermek, affetmek, toparlamak. Bu yıl bıraktığını bir sonraki 1. yılına taşımak zorunda kalmazsın.',
    ],
  },
}


/** Digit sum (1–9) of day + month that leads to `personalYear` in `year`. */
export const personalYearLookup = (personalYear: number, year: number) => rootNumber(personalYear - rootNumber(year) + 9)

export const fillPersonalYear = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (all, key: string) => (key in vars ? String(vars[key]) : all))
