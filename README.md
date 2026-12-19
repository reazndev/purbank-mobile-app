<img src="https://raw.githubusercontent.com/reazndev/purbank-meta/main/.github/purbank.png" alt="" height="18" align="absmiddle"> **Purbank** was our final school project, built by [Lukas](https://github.com/lhilfiker), [David](https://github.com/seakyy), [Milan](https://github.com/bettercallmilan) and [Florian (Reazn)](https://github.com/reazndev).

Watch the showcase at [purbank.ch/showcase](https://purbank.ch/showcase). If that link is broken, try [purbank.ruu.by](https://purbank.ruu.by).

This repo is archived. We finished school, got a good grade and had a truly fun time, but all good things must come to an end.

<details>
<summary>What is Purbank?</summary>

Purbank is an e-banking app we built as a school project. Customers hold accounts, send payments and exchange currencies in the web app, and approve logins and payments in the mobile app. Admins manage users, accounts and payments and read an audit log.

Purbank was never a real bank. We had no banking license and no real customers, and no transaction ever moved real money.

It's split across four repos:

- [purbank-meta](https://github.com/reazndev/purbank-meta): setup with Docker Compose, Caddy and PostgreSQL
- [purbank-backend](https://github.com/reazndev/purbank-backend): the Spring Boot API
- [purbank-web-frontend](https://github.com/reazndev/purbank-web-frontend): the Angular web app
- [purbank-mobile-app](https://github.com/reazndev/purbank-mobile-app): the React Native app for approvals

</details>

<details>
<summary>Original README</summary>

# Purbank Mobile App

**Voraussetzungen**
   1. Node.js (LTS Version) installiert.
   2. Android Studio installiert (inkl. Android SDK & Command-line Tools).
   3. JAVA_HOME Umgebungsvariable gesetzt (JDK 17 oder 21 empfohlen).
   4. Ein Android-Gerät per USB angeschlossen und im gleichen Netzwerk.

Im Ordner ```/purbank-mobile-app/Purbank/```

```bash
cp .env-example .env
```

In ```.env```:

IP Adresse des Computers angeben auf dem das Backend läuft.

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


</details>

If you have any questions, feel free to [contact me](mailto:hi@ruu.by).
