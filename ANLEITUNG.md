# Nexora online stellen – gratis, ca. 10 Minuten

Nexora holt jede Minute echte Nachrichten von 28 seriösen Sendern aus aller Welt
(Tagesschau, ZDF, Deutschlandfunk, DW, SRF, NZZ, ORF, BBC, France 24, RFI, Le Monde,
Euronews, El País, ANSA, NOS, NPR, PBS, CBC, ABC Australia, RNZ, Yonhap, CNA,
Al Jazeera, The Hindu, SABC, Buenos Aires Times, UN News).

Dafür läuft ein kleiner Abruf-Dienst bei **Netlify**. Der Gratis-Plan reicht: Die Sender
werden höchstens einmal pro Minute abgerufen, egal wie viele Leute Nexora gleichzeitig nutzen.
Keine Kreditkarte nötig.

## Schritt 1 – Dateien auf GitHub hochladen
1. Auf <https://github.com> ein kostenloses Konto anlegen (falls noch keins da ist).
2. Oben rechts **+ → New repository**. Name: `nexora`. **Public** auswählen. **Create repository**.
3. Auf der neuen Seite auf **uploading an existing file** klicken.
4. Den Inhalt des Ordners `nexora-website` (alle Dateien **und** die Ordner `data` und `netlify`)
   ins Browserfenster ziehen. Unten **Commit changes** klicken.

## Schritt 2 – Mit Netlify verbinden
1. Auf <https://app.netlify.com> mit dem GitHub-Konto anmelden (**Sign up with GitHub**).
2. **Add new site → Import an existing project → GitHub** → das Repository `nexora` wählen.
3. Nichts ändern, einfach **Deploy** klicken. Nach 1–2 Minuten ist Nexora online,
   z. B. unter `https://irgendwas.netlify.app`.
4. Unter **Site configuration → Change site name** kannst du die Adresse ändern, z. B. `nexora-news`
   → `https://nexora-news.netlify.app`.

## Prüfen
- Unten auf der Seite steht: **LIVE · 28 seriöse Sender · … Meldungen**.
- `https://DEINE-ADRESSE.netlify.app/api/news` zeigt die Rohdaten (für Neugierige).

## Später etwas ändern
Datei auf GitHub ersetzen (gleicher Name, **Add file → Upload files**) → Netlify stellt
die neue Version automatisch online.

Ortsdaten: GeoNames (CC BY 4.0). Nachrichten: jeweilige Sender – Nexora zeigt nur Titel,
Kurztext und den Link zum Originalartikel.
