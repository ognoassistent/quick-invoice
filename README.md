# 📄 Quick Invoice

Schnelle Rechnungsgenerierung für Freelancer - einfach, professionell, lokal.

## ✨ Features

- **⚡ Schnelle Rechnungserstellung** - Intuitive Eingabemaske
- **📋 Positionen verwalten** - Unbegrenzte Rechnungspositionen
- **💰 Automatische Berechnung** - Zwischensumme, MwSt, Gesamtbetrag
- **🏢 Firmendaten speichern** - Deine Daten für alle Rechnungen
- **📊 Rechnungsübersicht** - Alle Rechnungen in der Sidebar
- **👁️ Vorschau** - Vorher ansehen, bevor du speicherst
- **📥 PDF Export** - Als HTML speichern (drucken als PDF)
- **💾 LocalStorage** - Alle Daten bleiben lokal
- **🌙 Dark Mode** - Modernes Design

## 🚀 Verwendung

1. Öffne `index.html` im Browser
2. Gehe zu "Einstellungen" und hinterlege deine Firmendaten
3. Klicke "Neue Rechnung"
4. Fülle Kundendaten und Positionen aus
5. Speichern, Vorschau ansehen oder als PDF exportieren

## 📁 Struktur

```
05-quick-invoice/
├── index.html      # Hauptseite
├── styles.css      # Dark Mode Styling
├── app.js          # App-Logik
└── README.md       # Dokumentation
```

## 📝 Rechnungsfelder

- **Rechnungsnummer** (auto-generiert)
- **Rechnungsdatum**
- **Fälligkeitsdatum**
- **Von** (deine Firmendaten)
- **An** (Kundenadresse)
- **Positionen** (Beschreibung, Menge, Preis)
- **MwSt-Berechnung**
- **Notizen / Zahlungsbedingungen**

## ⚙️ Einstellungen

- Firmenname
- Adresse
- Steuernummer
- USt-IdNr
- Bankverbindung
- MwSt-Satz
- Zahlungsziel
- Rechnungspräfix

## 💾 Datenpersistenz

Alle Daten werden im Browser-LocalStorage gespeichert:
- Firmendaten
- Rechnungen
- Einstellungen

## 📱 Responsive

Funktioniert auf Desktop und Tablet.

---

**Made with 📄 by ognoassistent**
