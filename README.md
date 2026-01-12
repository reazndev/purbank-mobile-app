# Purbank Mobile App

**Voraussetzungen**
   1. Node.js (LTS Version) installiert.
   2. Android Studio installiert (inkl. Android SDK & Command-line Tools).
   3. JAVA_HOME Umgebungsvariable gesetzt (JDK 17 oder 21 empfohlen).
   4. Ein Android-Gerät per USB angeschlossen und ich gleichen Netzwerk.

Im Ordner ```/purbank-mobile-app/Purbank/```

```bash
cp .env-example .env
```

In ```.env```:

IP Addresse des Computers angeben auf dem das Backend läuft.

Beispiel:
```env
EXPO_PUBLIC_BACKEND_URL=http://192.168.1.166:8080/api/v1
```

Danach 

```bash
npm install
adb devices
```

Hier muss ein Gerät als Output angezeigt werden.
```bash
List of devices attached
56171JEBF15148 device
```

```bash
npm run android
```

*Dies kann beim ersten Start ein paar Minuten dauern, danach sollte es aber innert Sekunden starten.*

