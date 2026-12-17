# Store listing – Deutsch (de)

- App Store Connect localization: **German**; Google Play Console: **Deutsch – de-DE**.
- Tone: du-Form, Tarot als Spiegel zur Selbstreflexion und Unterhaltung, keine Vorhersage (wie in `mobile/src/i18n/strings/de.ts`). Swiss spelling ("ss") is not used, the app strings use "ß".
- Character counts: `[...text].length` (Unicode code points), counted with Node. The keywords field also shows its UTF-8 byte count: Apple limits keywords to **100 bytes**, and ä/ö/ü/ß take 2 bytes each.

| Link | URL |
|---|---|
| Datenschutz | https://4mytarot.com/de/datenschutz/ |
| AGB | https://4mytarot.com/de/agb/ |
| Konto löschen (Play) | https://4mytarot.com/de/konto-loeschen/ |
| Support URL | **TODO(client)**, see README |
| Marketing URL | **TODO(client)**, e.g. https://4mytarot.com/de/ |

## App name (App Store + Google Play · max 30)

```text
4mytarot: Tarot & Tageskarte
```

Characters: 28 / 30

## Subtitle (App Store · max 30)

```text
Legungen, Tagebuch & Reflexion
```

Characters: 30 / 30

## Short description (Google Play · max 80)

```text
Deine Tageskarte, Legungen mit eigener Hand und dein Tarot-Tagebuch.
```

Characters: 68 / 80

## Keywords (App Store · max 100)

Kommagetrennt, ohne Leerzeichen nach dem Komma. Wörter aus Name und Untertitel (4mytarot, Tarot, Tageskarte, Legungen, Tagebuch, Reflexion) fehlen absichtlich, Apple indexiert sie ohnehin. Keine Marken- oder Konkurrenznamen.

```text
Kartenlegen,Tarotkarten,Legesystem,Keltisches,Kreuz,Hufeisen,Arkana,Deutung,Stimmung,Journal,Liebe
```

Characters: 98 / 100 · UTF-8 bytes: 98 / 100

## Promotional text (App Store · max 170)

```text
Zieh deine Tageskarte, misch und wähl die Karten mit eigener Hand und halte in deinem Tagebuch fest, was sie in dir auslösen. Tarot als Spiegel – keine Vorhersage.
```

Characters: 163 / 170

## Full description (App Store + Google Play · max 4000)

```text
4mytarot ist ein ruhiger Ort für Tarot als Spiegel: Zieh deine Tageskarte, lege Karten mit eigener Hand und halte in deinem Tagebuch fest, was sie in dir auslösen. Gemacht zur Selbstreflexion und Unterhaltung – die Karten sagen nicht die Zukunft voraus.

DEINE TAGESKARTE – AUCH OFFLINE
Eine Karte für deinen Tag, mit Schlüsselbegriffen, Bedeutung und einer Frage, die dich begleitet. Alle 78 Karten und ihre Texte sind auf deinem Gerät, deshalb funktioniert die Tageskarte auch ohne Verbindung.

DAS RITUAL – MIT EIGENER HAND
Tippe oder wische, um zu mischen, fächere die Karten auf, wähle die, die dich ansprechen, und deck sie nacheinander auf – mit sanftem haptischem Feedback. Stell eine Frage, wenn du magst, und wähle ein Thema: Liebe, Beruf, Entscheidung, persönliches Wachstum und mehr.

LEGESYSTEME FÜR JEDE FRAGE
Gratis: die 3-Karten-Legung, die Vier-Elemente-Legung und die Traumdeutung mit Tarot. Premium öffnet zehn weitere, darunter das Keltische Kreuz, die Hufeisen-Legung, das Liebeskreuz und den Entscheidungs-Spiegel.

DEINE PERSÖNLICHE DEUTUNG
Mit einem kostenlosen Konto bekommst du eine persönliche Deutung zu deinen Karten und deiner Frage. Ein KI-Dienst (Google Gemini) schreibt sie für genau diese Legung, am Ende steht eine Frage zum Nachdenken. Mit dem kostenlosen Konto gibt es einige Deutungen pro Tag, mit Premium mehr.

DEIN TAROT-TAGEBUCH
Speichere deine Legungen, notiere, was dich bewegt, und wie du dich damit fühlst: ruhig, zuversichtlich, neugierig, unsicher oder schwer. Wiederkehrende Karten zeigen dir, welche Themen dich gerade begleiten. Ohne Konto bleibt dein Tagebuch auf diesem Gerät, mit Konto wird es mit 4mytarot.com abgeglichen.

SANFTE TÄGLICHE ERINNERUNG
Wenn du möchtest, erinnert dich die App zur gewählten Uhrzeit an deine Tageskarte. Du kannst die Erinnerung jederzeit ausschalten.

SECHS SPRACHEN
Deutsch, Englisch, Spanisch, Französisch, Italienisch und Türkisch.

PREMIUM (OPTIONAL)
Tageskarte, Gratis-Legesysteme und Tagebuch kosten nichts. Premium ist ein optionales Abo, das sich automatisch verlängert, monatlich oder jährlich. Es öffnet alle Premium-Legesysteme in der App und auf 4mytarot.com und mehr persönliche Deutungen pro Tag. Zum Abschließen brauchst du ein 4mytarot-Konto; hast du Premium schon über 4mytarot.com, melde dich einfach an. Den Preis siehst du in der App vor dem Kauf. Bezahlt wird über dein App-Store- oder Google-Play-Konto. Das Abo verlängert sich automatisch, wenn du es nicht vor Ende des laufenden Zeitraums kündigst (im App Store mindestens 24 Stunden vorher). Verwalten und kündigen kannst du es in den Einstellungen deines Store-Kontos.

DEINE PRIVATSPHÄRE
Keine Werbung, kein Tracking, keine Analyse-Tools. Dein Konto kannst du jederzeit in der App löschen: Einstellungen → Konto → Konto löschen.

BITTE BEACHTE
4mytarot dient der Selbstreflexion und Unterhaltung. Die Karten geben Impulse, über dich und deine Situation nachzudenken – sie sagen nicht die Zukunft voraus. Sie ersetzen keine medizinische, psychologische, rechtliche oder finanzielle Beratung. Ein Konto kannst du ab 18 Jahren anlegen.

Datenschutz: https://4mytarot.com/de/datenschutz/
AGB: https://4mytarot.com/de/agb/
```

Characters: 3180 / 4000

## What's new in version 1.0 (Google Play release notes · max 500)

App Store Connect zeigt "What's New" bei der ersten Version nicht an ([Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information)); der Text ist für die Play-Versionshinweise und das erste App-Store-Update.

```text
Die erste Version der 4mytarot-App: deine Tageskarte, auch offline; Legungen, die du selbst mischst, auswählst und aufdeckst; eine persönliche Deutung deiner Legung; ein Tarot-Tagebuch mit Notizen, Stimmungen und wiederkehrenden Karten; eine tägliche Erinnerung; Anmeldung mit E-Mail, Apple oder Google; und optional Premium. In sechs Sprachen.
```

Characters: 344 / 500
