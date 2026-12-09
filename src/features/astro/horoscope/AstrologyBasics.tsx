/**
 * v1 AstrologyBasicsSection ("Astrologie verstehen"): sun sign, moon sign and the four
 * elements, as native <details> so every answer is in the server HTML. Texts verbatim.
 */
import { Droplets, Flame, HelpCircle, Mountain, Moon, Sun, Wind, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ZodiacElement } from '@core/data/zodiacSigns'
import type { Locale } from '@/routes/locales'
import { cn } from '@/ui/cn'
import { h2Class } from '@/ui/page'
import { IconTile } from '../lumen'
import { WESTERN_TINTS } from '../zodiac/tints'

type ElementText = { name: string; traits: string; signs: string }

const BASICS_CONTENT: Record<Locale, {
  title: string;
  subtitle: string;
  sunSign: { title: string; description: string; details: string };
  moonSign: { title: string; description: string; details: string };
  elements: { 
    title: string; 
    description: string;
    fire: ElementText;
    earth: ElementText;
    air: ElementText;
    water: ElementText;
  };
}> = {
  de: {
    title: "Astrologie verstehen",
    subtitle: "Die Grundlagen der Sternzeichen-Deutung",
    sunSign: {
      title: "Was ist das Sonnenzeichen?",
      description: "Dein Sonnenzeichen wird durch das Datum deiner Geburt bestimmt und repräsentiert dein Kern-Selbst.",
      details: "Das Sonnenzeichen ist das bekannteste Element deines Geburtshoroskops. Es zeigt deine grundlegende Persönlichkeit, deinen Lebenszweck und wie du dich in der Welt ausdrückst. Die Sonne steht für dein Ego, deinen Willen und deine bewusste Identität. Wenn jemand fragt 'Was ist dein Sternzeichen?', meint er in der Regel dein Sonnenzeichen."
    },
    moonSign: {
      title: "Was ist das Mondzeichen?",
      description: "Dein Mondzeichen wird durch die Position des Mondes bei deiner Geburt bestimmt und zeigt deine emotionale Natur.",
      details: "Das Mondzeichen offenbart deine innere Welt – deine Gefühle, Instinkte und unbewussten Reaktionen. Es zeigt, wie du dich emotional verhältst, was du brauchst um dich sicher zu fühlen, und wie du Geborgenheit erlebst. Während das Sonnenzeichen zeigt, wer du bist, zeigt das Mondzeichen, wie du fühlst. Für eine genaue Berechnung wird die Geburtszeit benötigt."
    },
    elements: {
      title: "Die vier Elemente",
      description: "Jedes Sternzeichen gehört zu einem der vier Elemente, die grundlegende Energiequalitäten beschreiben.",
      fire: { name: "Feuer", traits: "Leidenschaft, Energie, Mut, Impulsivität", signs: "Widder, Löwe, Schütze" },
      earth: { name: "Erde", traits: "Stabilität, Praktikabilität, Ausdauer, Sinnlichkeit", signs: "Stier, Jungfrau, Steinbock" },
      air: { name: "Luft", traits: "Intellekt, Kommunikation, Flexibilität, Soziales", signs: "Zwillinge, Waage, Wassermann" },
      water: { name: "Wasser", traits: "Emotion, Intuition, Empathie, Tiefe", signs: "Krebs, Skorpion, Fische" }
    }
  },
  en: {
    title: "Understanding Astrology",
    subtitle: "The basics of zodiac interpretation",
    sunSign: {
      title: "What is the Sun Sign?",
      description: "Your sun sign is determined by your birth date and represents your core self.",
      details: "The sun sign is the most well-known element of your birth chart. It shows your basic personality, life purpose, and how you express yourself in the world. The sun represents your ego, will, and conscious identity. When someone asks 'What's your sign?', they usually mean your sun sign."
    },
    moonSign: {
      title: "What is the Moon Sign?",
      description: "Your moon sign is determined by the moon's position at your birth and reveals your emotional nature.",
      details: "The moon sign reveals your inner world – your feelings, instincts, and unconscious reactions. It shows how you behave emotionally, what you need to feel secure, and what comforts you. While the sun sign shows who you are, the moon sign shows how you feel. You need your birth time for an accurate calculation."
    },
    elements: {
      title: "The Four Elements",
      description: "Each zodiac sign belongs to one of four elements, each describing a fundamental kind of energy.",
      fire: { name: "Fire", traits: "Passion, energy, courage, impulsivity", signs: "Aries, Leo, Sagittarius" },
      earth: { name: "Earth", traits: "Stability, practicality, endurance, sensuality", signs: "Taurus, Virgo, Capricorn" },
      air: { name: "Air", traits: "Intellect, communication, flexibility, sociability", signs: "Gemini, Libra, Aquarius" },
      water: { name: "Water", traits: "Emotion, intuition, empathy, depth", signs: "Cancer, Scorpio, Pisces" }
    }
  },
  es: {
    title: "Fundamentos de astrología",
    subtitle: "Las bases para interpretar los signos del zodiaco",
    sunSign: {
      title: "¿Qué es el signo solar?",
      description: "Tu signo solar depende de tu fecha de nacimiento y representa tu esencia.",
      details: "El signo solar es el elemento más conocido de tu carta natal. Muestra tu personalidad básica, tu propósito vital y tu forma de expresarte en el mundo. El Sol representa el ego, la voluntad y la identidad consciente. Cuando alguien te pregunta «¿De qué signo eres?», casi siempre se refiere a tu signo solar."
    },
    moonSign: {
      title: "¿Qué es el signo lunar?",
      description: "Tu signo lunar depende de la posición de la Luna en el momento de tu nacimiento y revela tu naturaleza emocional.",
      details: "El signo lunar revela tu mundo interior: tus sentimientos, tus instintos y tus reacciones inconscientes. Muestra cómo vives las emociones, qué necesitas para sentirte a salvo y qué te reconforta. Para calcularlo con precisión necesitas tu hora de nacimiento."
    },
    elements: {
      title: "Los cuatro elementos",
      description: "Cada signo del zodiaco pertenece a uno de los cuatro elementos, que describen cualidades básicas de energía.",
      fire: { name: "Fuego", traits: "Pasión, energía, valentía, impulsividad", signs: "Aries, Leo, Sagitario" },
      earth: { name: "Tierra", traits: "Estabilidad, sentido práctico, constancia, sensualidad", signs: "Tauro, Virgo, Capricornio" },
      air: { name: "Aire", traits: "Intelecto, comunicación, flexibilidad, sociabilidad", signs: "Géminis, Libra, Acuario" },
      water: { name: "Agua", traits: "Emoción, intuición, empatía, profundidad", signs: "Cáncer, Escorpio, Piscis" }
    }
  },
  fr: {
    title: "Comprendre l'astrologie",
    subtitle: "Les bases pour interpréter les signes du zodiaque",
    sunSign: {
      title: "Qu'est-ce que le signe solaire ?",
      description: "Ton signe solaire dépend de ta date de naissance et reflète ton essence.",
      details: "Le signe solaire est l'élément le plus connu de ton thème natal. Il décrit ta personnalité profonde, ce qui te pousse à avancer et ta façon de t'exprimer dans le monde. Le Soleil représente ton ego, ta volonté et ton identité consciente. Quand on te demande « Tu es de quel signe ? », c'est généralement de ton signe solaire qu'il s'agit."
    },
    moonSign: {
      title: "Qu'est-ce que le signe lunaire ?",
      description: "Ton signe lunaire dépend de la position de la Lune à ta naissance et révèle ta nature émotionnelle.",
      details: "Le signe lunaire révèle ton monde intérieur : tes émotions, tes instincts et tes réactions inconscientes. Il montre comment tu vis tes émotions et ce dont tu as besoin pour te sentir en sécurité. Pour le calculer avec précision, il faut connaître ton heure de naissance."
    },
    elements: {
      title: "Les quatre éléments",
      description: "Chaque signe du zodiaque appartient à l'un des quatre éléments, qui décrivent des qualités d'énergie fondamentales.",
      fire: { name: "Feu", traits: "Passion, énergie, courage, impulsivité", signs: "Bélier, Lion, Sagittaire" },
      earth: { name: "Terre", traits: "Stabilité, sens pratique, endurance, sensualité", signs: "Taureau, Vierge, Capricorne" },
      air: { name: "Air", traits: "Intellect, communication, flexibilité, sociabilité", signs: "Gémeaux, Balance, Verseau" },
      water: { name: "Eau", traits: "Émotion, intuition, empathie, profondeur", signs: "Cancer, Scorpion, Poissons" }
    }
  },
  it: {
    title: "Capire l'astrologia",
    subtitle: "Le basi per interpretare i segni zodiacali",
    sunSign: {
      title: "Cos'è il segno solare?",
      description: "Il tuo segno solare è determinato dalla data di nascita e rappresenta la tua essenza.",
      details: "Il segno solare è l'elemento più noto del tuo tema natale. Mostra la tua personalità di base, ciò che ti motiva e il modo in cui ti esprimi nel mondo. Il Sole rappresenta il tuo io, la tua volontà e la tua identità consapevole. Quando qualcuno ti chiede 'Di che segno sei?', di solito intende il segno solare."
    },
    moonSign: {
      title: "Cos'è il segno lunare?",
      description: "Il tuo segno lunare dipende dalla posizione della Luna al momento della nascita e rivela la tua natura emotiva.",
      details: "Il segno lunare rivela il tuo mondo interiore: sentimenti, istinti e reazioni inconsce. Mostra come vivi le emozioni e di che cosa hai bisogno per sentirti al sicuro. Per un calcolo preciso serve l'ora di nascita."
    },
    elements: {
      title: "I quattro elementi",
      description: "Ogni segno zodiacale appartiene a uno dei quattro elementi, che ne descrivono il temperamento di fondo.",
      fire: { name: "Fuoco", traits: "Passione, energia, coraggio, impulsività", signs: "Ariete, Leone, Sagittario" },
      earth: { name: "Terra", traits: "Stabilità, praticità, resistenza, sensualità", signs: "Toro, Vergine, Capricorno" },
      air: { name: "Aria", traits: "Intelletto, comunicazione, flessibilità, socievolezza", signs: "Gemelli, Bilancia, Acquario" },
      water: { name: "Acqua", traits: "Emozione, intuizione, empatia, profondità", signs: "Cancro, Scorpione, Pesci" }
    }
  },
  tr: {
    title: "Astrolojiyi Anlamak",
    subtitle: "Burç yorumlarının temelleri",
    sunSign: {
      title: "Güneş Burcu Nedir?",
      description: "Güneş burcun doğum tarihine göre belirlenir ve özünü temsil eder.",
      details: "Güneş burcu, doğum haritanın en bilinen unsurudur. Temel kişiliğini, yaşam amacını ve kendini dünyaya nasıl ifade ettiğini gösterir. Güneş; egonu, iradeni ve bilinçli kimliğini temsil eder. Biri 'Burcun ne?' diye sorduğunda genellikle güneş burcunu kastediyordur."
    },
    moonSign: {
      title: "Ay Burcu Nedir?",
      description: "Ay burcun, doğduğun anda Ay'ın bulunduğu burca göre belirlenir ve duygusal doğanı ortaya koyar.",
      details: "Ay burcu iç dünyanı ortaya koyar: duygularını, içgüdülerini ve bilinçsiz tepkilerini. Duygusal olarak nasıl tepki verdiğini ve kendini güvende hissetmek için neye ihtiyaç duyduğunu gösterir. Doğru hesaplama için doğum saatin gerekir."
    },
    elements: {
      title: "Dört Element",
      description: "Her burç, temel enerji niteliklerini tanımlayan dört elementten birine aittir.",
      fire: { name: "Ateş", traits: "Tutku, enerji, cesaret, dürtüsellik", signs: "Koç, Aslan, Yay" },
      earth: { name: "Toprak", traits: "Kararlılık, pratiklik, dayanıklılık, duyusallık", signs: "Boğa, Başak, Oğlak" },
      air: { name: "Hava", traits: "Zekâ, iletişim, esneklik, sosyallik", signs: "İkizler, Terazi, Kova" },
      water: { name: "Su", traits: "Duygu, sezgi, empati, derinlik", signs: "Yengeç, Akrep, Balık" }
    }
  }
};


function ElementCard({ element, icon: Icon, text }: { element: ZodiacElement; icon: LucideIcon; text: ElementText }) {
  const tint = WESTERN_TINTS[element]
  return (
    <div className={cn('relative isolate overflow-hidden rounded-3xl p-5 ring-1', tint.panel)}>
      <Icon aria-hidden className={cn('absolute -right-4 -top-4 -z-10 size-24 opacity-[0.08]', tint.text)} />
      <div className="mb-3 flex items-center gap-3">
        <span className={cn('grid size-10 place-items-center rounded-full bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line dark:bg-white/5', tint.text)}>
          <Icon className="size-5" aria-hidden />
        </span>
        <h4 className={cn('font-sans text-base font-bold', tint.text)}>{text.name}</h4>
      </div>
      <p className="mb-2 text-sm leading-relaxed text-ink">{text.traits}</p>
      <p className="text-xs font-semibold text-ink-muted">{text.signs}</p>
    </div>
  )
}

function Item({ icon, title, description, children }: { icon: ReactNode; title: string; description: string; children: ReactNode }) {
  return (
    <details className="group transition-colors open:bg-accent-soft/40">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-5 py-5 transition hover:text-accent sm:px-7 [&::-webkit-details-marker]:hidden">
        <IconTile>{icon}</IconTile>
        <span className="flex-1 text-left">
          <h3 className="block font-serif text-[1.15rem] font-[450] leading-snug tracking-[-0.005em] text-ink sm:text-[1.3rem]">{title}</h3>
          <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{description}</span>
        </span>
        <span
          aria-hidden
          className="relative grid size-9 shrink-0 place-items-center rounded-full bg-surface-sunken text-accent ring-1 ring-line transition duration-300 group-open:rotate-45 group-open:bg-accent group-open:text-accent-ink group-open:ring-accent motion-reduce:transition-none"
        >
          <span className="absolute h-[1.5px] w-3.5 rounded-full bg-current" />
          <span className="absolute h-3.5 w-[1.5px] rounded-full bg-current" />
        </span>
      </summary>
      <div className="px-5 pb-6 sm:px-7 sm:pl-[5.5rem]">{children}</div>
    </details>
  )
}

export function AstrologyBasics({ locale }: { locale: Locale }) {
  const content = BASICS_CONTENT[locale] ?? BASICS_CONTENT.de
  return (
    <section aria-labelledby="astrology-basics" className="grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <IconTile className="mb-5">
          <HelpCircle aria-hidden />
        </IconTile>
        <h2 id="astrology-basics" className={h2Class}>
          {content.title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">{content.subtitle}</p>
      </div>
      <div className="divide-y divide-line overflow-hidden rounded-3xl bg-surface-raised shadow-[var(--shadow-card)] ring-1 ring-line">
        <Item icon={<Sun aria-hidden />} title={content.sunSign.title} description={content.sunSign.description}>
          <p className="leading-relaxed text-ink-muted">{content.sunSign.details}</p>
        </Item>
        <Item icon={<Moon aria-hidden />} title={content.moonSign.title} description={content.moonSign.description}>
          <p className="leading-relaxed text-ink-muted">{content.moonSign.details}</p>
        </Item>
        <Item icon={<Flame aria-hidden />} title={content.elements.title} description={content.elements.description}>
          <div className="mt-1 grid gap-3 sm:grid-cols-2">
            <ElementCard element="fire" icon={Flame} text={content.elements.fire} />
            <ElementCard element="earth" icon={Mountain} text={content.elements.earth} />
            <ElementCard element="air" icon={Wind} text={content.elements.air} />
            <ElementCard element="water" icon={Droplets} text={content.elements.water} />
          </div>
        </Item>
      </div>
    </section>
  )
}
