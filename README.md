<p align="center">
  <a href="https://rahimsafi756-droid.github.io/media-downloader/download/"><img src="download/banner.webp" alt="Media Downloader auf Windows und Android"></a>
</p>

<p align="center">
  <a href="https://rahimsafi756-droid.github.io/media-downloader/download/#android"><img src="https://img.shields.io/badge/Android-1.12-003d37?style=for-the-badge&logo=android&logoColor=white" alt="Android 1.12"></a>
  <a href="https://rahimsafi756-droid.github.io/media-downloader/download/#windows"><img src="https://img.shields.io/badge/Windows-1.12-003d37?style=for-the-badge" alt="Windows 1.12"></a>
</p>

<p align="center">
  <a href="https://rahimsafi756-droid.github.io/media-downloader/download/"><b>Herunterladen</b></a> ·
  <a href="#funktionen">Funktionen</a> ·
  <a href="#bilder">Bilder</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#fragen-und-antworten">Fragen</a>
</p>

Media Downloader speichert Musik und Videos auf deinem Gerät und spielt sie ohne Internet ab. Du brauchst kein Konto, und deine Mediathek bleibt auf deinem Gerät.

## Funktionen

- **Video und Audio:** Videos als MP4, Musik als MP3, M4A oder im Originalton
- **Ganze Playlists:** Listen mit einem Link laden. Doppelte Titel werden erkannt.
- **Eigener Musikplayer:** mit Covern, Alben, Playlists, Favoriten und einstellbarem Tempo
- **ZIP-Export:** mehrere Titel in einer Datei sichern
- **Drei Sprachen:** Deutsch, Englisch und Persisch

## Bilder

### Windows

| Musikplayer | Downloads |
| :---: | :---: |
| <img src="download/app-windows.webp" alt="Musikplayer auf Windows mit Covern und Songliste"> | <img src="download/app-windows-downloads.webp" alt="Download-Ansicht auf Windows"> |

### Android

| Downloads | Musikplayer |
| :---: | :---: |
| <img src="download/app-android.webp" width="280" alt="Download-Ansicht auf dem Handy"> | <img src="download/app-android-player.webp" width="280" alt="Musikplayer auf dem Handy"> |

<sub>Songs, Künstler und Cover auf den Bildern sind erfundene Beispiele.</sub>

## Verfügbarkeit

| Gerät | Version | Voraussetzung | Download |
| --- | --- | --- | --- |
| Android | 1.12 | Android 8 oder neuer, ARM-Prozessor | [APK (100 MB)](https://rahimsafi756-droid.github.io/media-downloader/download/#android) |
| Windows | 1.12 | Windows 10 oder 11, 64 Bit | [Setup (153 MB)](https://github.com/rahimsafi756-droid/media-downloader/releases/download/v1.12/Media-Downloader-Setup.exe) |
| iPhone und iPad | | | Coming soon |
| Mac | | | Coming soon |
| Linux und Chromebook | | | Coming soon |

## Installation

### Windows

1. [Setup herunterladen](https://github.com/rahimsafi756-droid/media-downloader/releases/download/v1.12/Media-Downloader-Setup.exe) und öffnen.
2. Zeigt Windows „Der Computer wurde durch Windows geschützt“, auf „Weitere Informationen“ und „Trotzdem ausführen“ klicken. Die Meldung erscheint, weil die Datei nicht digital signiert ist.
3. „Installieren“ anklicken. Danach öffnet sich die App.

Python, FFmpeg und Node.js sind enthalten. Administratorrechte sind nicht nötig.

### Android

1. APK auf der [Downloadseite](https://rahimsafi756-droid.github.io/media-downloader/download/#android) herunterladen und antippen.
2. Fragt Android nach, die Installation für deinen Browser erlauben.
3. „Installieren“ wählen und die App öffnen.

## Fragen und Antworten

<details>
<summary><b>Welche Version habe ich?</b></summary>
<br>
Öffne in der App die Einstellungen. Ab Version 1.12 steht die Nummer dort ganz oben.
</details>

<details>
<summary><b>Wie aktualisiere ich die App?</b></summary>
<br>
Android: In der App unter Einstellungen auf „Nach Updates suchen“ tippen. Windows: Das neue Setup über die alte Version installieren. Lösche die alte App vorher nicht, damit deine Mediathek erhalten bleibt.
</details>

<details>
<summary><b>Wie prüfe ich, ob meine Datei echt ist?</b></summary>
<br>
Vergleiche die SHA-256-Prüfsumme deiner Datei mit der <a href="download/SHA256.txt">Liste der Prüfsummen</a>. Unter Windows zeigt dir dieser Befehl die Prüfsumme: <code>certutil -hashfile Media-Downloader-Setup.exe SHA256</code>
</details>

<details>
<summary><b>Warum klappt ein Download nicht?</b></summary>
<br>
Nicht jede Quelle erlaubt Downloads. Private, gesperrte oder kopiergeschützte Titel lassen sich nicht laden. Die Windows-App zeigt dir den Grund an.
</details>

<details>
<summary><b>Wo melde ich einen Fehler?</b></summary>
<br>
Beschreibe ihn unter <a href="https://github.com/rahimsafi756-droid/media-downloader/issues">Issues</a>. Nenne dein Gerät, die Version und die Fehlermeldung. Schreibe dort keine persönlichen Daten hinein, die Seite ist öffentlich.
</details>

## Rechtliches

Lade nur eigene oder zum Download freigegebene Medien. Beachte die Nutzungsbedingungen der jeweiligen Quelle.

Das Windows-Setup enthält [yt-dlp](https://github.com/yt-dlp/yt-dlp), [FFmpeg](https://ffmpeg.org/), [Node.js](https://nodejs.org/) und [Python](https://www.python.org/). Diese Programme stehen unter ihren eigenen Lizenzen.
