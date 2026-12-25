/**
 * A worked three-card reading on the tarot online page: one real question, three cards, and how
 * they are read together. Shows what a reading looks like before the visitor draws their own.
 */
import { loadCards } from '@/features/cards/server'
import type { Locale } from '@/routes/locales'
import { CardArt, PageSection, h3Class } from '@/ui/page'

/** The Emperor, The Hanged Man, The Star. */
const CARDS = [4, 12, 17] as const

interface ExampleCopy {
  title: string
  intro: string
  positions: readonly [string, string, string]
  texts: readonly [string, string, string]
  together: string
  togetherText: string
}

const COPY: Record<Locale, ExampleCopy> = {
  de: {
    title: 'Kartenlegen online: ein Beispiel mit drei Karten',
    intro: 'Die Frage: „Soll ich nach neun Jahren den Job wechseln?“ Gezogen wurden diese drei Karten.',
    positions: ['Vergangenheit', 'Gegenwart', 'Zukunft'],
    texts: [
      'Feste Strukturen, ein sicheres Gehalt, klare Zuständigkeiten. Die Karte erinnert daran, warum die Stelle lange gut gepasst hat.',
      'Stillstand, aber freiwillig: Die Figur hängt ruhig und sieht die Welt andersherum. Vielleicht fehlt nicht der Mut, sondern ein neuer Blick auf die Lage.',
      'Eine Richtung, die sich leicht anfühlt. Der Stern verspricht keine Stelle, er fragt: Wofür würdest du auch an einem müden Montag aufstehen?',
    ],
    together: 'Zusammen gelesen',
    togetherText:
      'Von der Sicherheit über die Pause zu einem eigenen Ziel. Die Legung sagt nicht „kündige“. Sie legt nahe, zuerst zu klären, wohin es gehen soll, und erst danach über das Wann zu entscheiden. Ein erster Schritt wäre, drei Stellen zu suchen, die dich wirklich neugierig machen.',
  },
  en: {
    title: 'An online tarot reading example with three cards',
    intro: 'The question: “Should I change jobs after nine years?” These three cards were drawn.',
    positions: ['Past', 'Present', 'Future'],
    texts: [
      'Firm structures, a safe salary, clear responsibilities. The card is a reminder of why the job was a good fit for so long.',
      'A standstill, but a chosen one: the figure hangs calmly and sees the world the other way round. Perhaps it is not courage that is missing but a new view of the situation.',
      'A direction that feels light. The Star does not promise a job; it asks what you would get up for even on a tired Monday.',
    ],
    together: 'Read together',
    togetherText:
      'From security, through a pause, to a goal of your own. The reading does not say “resign”. It suggests settling where you want to go first and only then deciding when. A first step would be to find three openings that make you genuinely curious.',
  },
  es: {
    title: 'Ejemplo de una tirada de tarot online con tres cartas',
    intro: 'La pregunta: «¿Debería cambiar de trabajo después de nueve años?». Salieron estas tres cartas.',
    positions: ['Pasado', 'Presente', 'Futuro'],
    texts: [
      'Estructuras firmes, un sueldo seguro, tareas claras. La carta recuerda por qué ese puesto encajó tan bien durante años.',
      'Una pausa, pero elegida: la figura cuelga tranquila y ve el mundo al revés. Quizá no falte valor, sino otra forma de mirar la situación.',
      'Una dirección que se siente ligera. La Estrella no promete un empleo; pregunta por qué te levantarías incluso un lunes de cansancio.',
    ],
    together: 'Las tres juntas',
    togetherText:
      'De la seguridad, pasando por una pausa, a una meta propia. La tirada no dice «renuncia». Sugiere aclarar primero adónde quieres ir y decidir después cuándo. Un primer paso sería buscar tres ofertas que de verdad te despierten curiosidad.',
  },
  fr: {
    title: 'Exemple d’un tirage de tarot en ligne à trois cartes',
    intro: 'La question\u00a0: «\u00a0Dois-je changer de travail après neuf ans\u00a0?\u00a0» Voici les trois cartes tirées.',
    positions: ['Passé', 'Présent', 'Futur'],
    texts: [
      'Des structures solides, un salaire sûr, des responsabilités claires. La carte rappelle pourquoi ce poste a longtemps convenu.',
      'Un arrêt, mais choisi\u00a0: le personnage est suspendu calmement et voit le monde à l’envers. Ce n’est peut-être pas le courage qui manque, mais un autre regard.',
      'Une direction qui paraît légère. L’Étoile ne promet pas un emploi, elle demande\u00a0: pour quoi te lèverais-tu même un lundi de fatigue\u00a0?',
    ],
    together: 'Les trois ensemble',
    togetherText:
      'De la sécurité à un but personnel, en passant par une pause. Le tirage ne dit pas «\u00a0démissionne\u00a0». Il suggère de clarifier d’abord où tu veux aller, puis de décider quand. Un premier pas\u00a0: chercher trois offres qui éveillent vraiment ta curiosité.',
  },
  it: {
    title: 'Esempio di una lettura dei tarocchi online con tre carte',
    intro: 'La domanda: «Dovrei cambiare lavoro dopo nove anni?». Sono uscite queste tre carte.',
    positions: ['Passato', 'Presente', 'Futuro'],
    texts: [
      'Strutture solide, uno stipendio sicuro, compiti chiari. La carta ricorda perché quel posto è andato bene a lungo.',
      'Una pausa, ma scelta: la figura è appesa con calma e vede il mondo al contrario. Forse non manca il coraggio, ma un altro sguardo sulla situazione.',
      'Una direzione che sembra leggera. La Stella non promette un impiego, chiede per che cosa ti alzeresti anche in un lunedì di stanchezza.',
    ],
    together: 'Le tre carte insieme',
    togetherText:
      'Dalla sicurezza, attraverso una pausa, verso un obiettivo tuo. La lettura non dice «licenziati». Suggerisce di chiarire prima dove vuoi andare e poi di decidere quando. Un primo passo: cercare tre offerte che ti incuriosiscano davvero.',
  },
  tr: {
    title: 'Üç kartla online tarot falı örneği',
    intro: 'Soru: “Dokuz yıldan sonra işimi değiştirmeli miyim?” Çekilen üç kart bunlar.',
    positions: ['Geçmiş', 'Şimdi', 'Gelecek'],
    texts: [
      'Sağlam bir düzen, güvenli bir maaş, net sorumluluklar. Kart, bu işin sana neden uzun süre uygun geldiğini hatırlatır.',
      'Bir duraklama, ama isteyerek: Figür sakince asılı durur ve dünyayı tersinden görür. Belki de eksik olan cesaret değil, duruma başka bir bakıştır.',
      'Hafif hissettiren bir yön. Yıldız bir iş vaat etmez; yorgun bir pazartesi sabahı bile ne için kalkacağını sorar.',
    ],
    together: 'Üçü bir arada',
    togetherText:
      'Güvenceden bir molaya, oradan da kendi hedefine. Açılım “istifa et” demiyor. Önce nereye gitmek istediğini netleştirmeni, zamanına sonra karar vermeni öneriyor. İlk adım, seni gerçekten meraklandıran üç ilan bulmak olabilir.',
  },
}

export async function ExampleReading({ locale }: { locale: Locale }) {
  const cards = await loadCards(locale)
  const c = COPY[locale]
  return (
    <PageSection id="example" title={c.title} intro={c.intro}>
      <ol className="grid gap-3 sm:gap-4 md:grid-cols-3">
        {CARDS.map((id, i) => (
          <li key={id} className="flex gap-4 rounded-3xl bg-surface-raised p-4 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-5">
            <span aria-hidden className="w-16 shrink-0 self-start sm:w-20">
              <CardArt cardId={id} sizes="80px" className="rounded-lg shadow-[var(--shadow-card)]" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-accent">{c.positions[i]}</p>
              <h3 className={h3Class}>{cards.name(id)}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-muted">{c.texts[i]}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-3xl bg-accent-soft/70 p-5 ring-1 ring-accent/10 sm:p-6">
        <h3 className={h3Class}>{c.together}</h3>
        <p className="mt-2 max-w-3xl leading-relaxed text-ink">{c.togetherText}</p>
      </div>
    </PageSection>
  )
}
