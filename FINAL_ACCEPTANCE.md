# Oskun Matikkapaja 1.0.0 · tekninen hyväksyntä

14.12.2026 · `feature/pelitilat` · [Projektitaulu](https://github.com/users/TuMe822/projects/5)

**Suositus** on ottaa versio laite- ja käyttäjätestiin. Paikallinen testaus läpäistiin.
Julkaisupäätös kuuluu Tuomakselle. Tämä asiakirja ei anna lupaa yhdistää haaraa,
luoda tagia tai julkaista.

## Toteutus ja hyväksyntätilanne

Kahdeksan pelitilaa toimivat suomeksi ja englanniksi. Käytössä ovat näytön numerot,
ulkoinen näppäimistö, kolmitasoiset vihjeet, palaute, pisteet, tulokset ja uusinta.
Päivän harjoitus ja Vaikeat laskut käyttävät aiempien vastausten oikeellisuutta,
vihjeitä, omaa vastaustahtia ja kertausväliä. Yksi virhe ei pudota sujuvaa laskua
pois hallittujen joukosta. [Käyttöohje ja valintasäännöt](README.md).

| Tehtävä | Näyttö ja jäljellä oleva työ |
|---|---|
| [#6 CI](https://github.com/TuMe822/oskun-matikkapaja/issues/6) | Tarkista GitHubista, että työnkulku kattaa kaikki pushit ja pull requestit. Varmenna kehityshaaran pushin asennus, lint, testit ja build onnistuneesta Actions-ajosta ennen sulkemista. |
| [#16](https://github.com/TuMe822/oskun-matikkapaja/issues/16) ja [#17](https://github.com/TuMe822/oskun-matikkapaja/issues/17) | Kaikki kuusi tilaa etenivät tuloksiin ja laskukohtaiset tulokset säilyivät. Vahvistettava rajaus on kuvattu alla. |
| [#32 Laite- ja käyttäjätestit](https://github.com/TuMe822/oskun-matikkapaja/issues/32) | Kirjaa todelliset havainnot iPadilta, iPhonelta, VoiceOverista ja lasten kokeilusta. Korjaa tärkeimmät ongelmat ja testaa muutokset uudelleen. |
| [#36 Julkaisu](https://github.com/TuMe822/oskun-matikkapaja/issues/36) | Auki, kunnes GitHubin tagi ja toimiva tuotantoversio osoittavat samaan committiin. |

### Mitä tulosten tallennus tarkoittaa tehtävissä #16 ja #17?

Molempien hyväksyntäkriteeri on ”kolme tilaa toimii alusta loppuun ja tulokset
tallentuvat”. **Suosittelen hyväksymään laskukohtaisen tallennuksen kurssiversioon.**
Tehtävissä ei edellytetä tulostaulukkoa, käyttäjätiliä tai palvelintallennusta.
Jos tuloksella tarkoitetaan myöhemmin avattavaa kierrosraporttia, nykyinen toteutus
ei täytä sitä vaatimusta. Kirjaa Tuomaksen hyväksymä tulkinta molempiin tehtäviin.

- [Vastauskäsittelijä](src/pages/Practice.tsx) tallentaa joka lähetyksellä hyväksytyn
  yrityksen. [Historia](src/history.ts) säilyttää pelitilan, laskun, annetun vastauksen,
  oikeellisuuden, vihjemäärän, yritysnumeron, päätöstiedon `final`, keston ja ajanhetken.
  Ensimmäinen virhe säilyy myös keskeytyksessä. Tyhjä tai myöhästynyt vastaus ei tallennu.
- [Pisteytys](src/engine/scoring.ts) laskee oikeat vastaukset ja pisteet vain kierroksen
  päättyneistä laskuista. Uusinta ei kahdenna tulosta. Kierrostunnistetta, valittua
  aikarajaa ja loppupisteitä ei säilytetä. Peräkkäisten kierrosten rajoja ei voi
  päätellä luotettavasti historiasta. Uudelleenlataus aloittaa uuden kierroksen.
- Alkuperäisen suunnitelman palvelin, SQLite, käyttäjätilit, synkronointi ja
  pelaajakohtainen seuranta kuuluvat jatkokehitykseen (#22–27 ja #40).
  Kurssiversio käyttää selaimen `localStorage`-avainta `om1-history-v1`. Raja on
  1 000 uusinta yritystä kaikista tiloista yhteensä. Yhdessä selainprofiilissa
  vastaukset ja mukautus ovat yhteisiä. Esimerkiksi 7 × 8 ja 8 × 7 ovat eri laskuja.
- Tyhjennys poistaa koko profiilin historian. Selain voi myös poistaa tiedot.
  Rinnakkaiset välilehdet voivat korvata toistensa kirjoituksia. Jos tallennus estyy
  tai tila loppuu, peli ja kierroksen pisteytys toimivat edelleen. Tallennusvirheestä
  ei tule pelinaikaista ilmoitusta eikä epäonnistunutta kirjausta yritetä uudestaan.

## Varmennetut tulokset

Sovelluskoodi vastaa versiota `faf1714`. [Testimuutos `c93fdcb`](https://github.com/TuMe822/oskun-matikkapaja/commit/c93fdcb1cb647937106a4d0673d6a8891d12275a)
lisäsi kahdeksan kokonaista kierrosta. Testit ja selaintarkistukset käyttivät
keinotekoisia vastauksia.

| Tarkistus | Havainto |
|---|---|
| Node.js 22.22.0, lukitut riippuvuudet | ESLint läpi, Vitest **190/190** ja 17/17 tiedostoa, TypeScript `tsc -b` ja Viten tuotantokäännös läpi. |
| [Kierrostestit](src/pages/History.test.tsx) | Jokaisessa tilassa yksi kierros tyhjällä historialla. Sovelluksen avaamisen jälkeen laskujärjestys, oikeiden määrä ja yrityksistä lasketut pisteet vastasivat tulosruutua. Väärä vastaus, uusinta ja Mestarikokeen yksi yritys mukana. |
| Erillinen Chromium-ajo, 390 × 844 | **8/8** kierrosta tuloksiin. Sivun uudelleenlataus jokaisen tilan jälkeen säilytti kaikki siihen mennessä kirjatut vastaukset. Yhteensä 81 päättynyttä laskua, 82 yritystä. Peruuttamisen jälkeen 82, vahvistetun poiston jälkeen 0. FI-valinta säilyi. Ei JavaScript-poikkeuksia. |
| Aiempi näkymätarkistus | 588/588 Chromium-tarkistusta, kaksi kieltä ja seitsemän näyttökokoa. Kyseessä olivat simuloidut näkymät. Erilliset selainajot eivät sisälly `npm test` -komentoon. |
| [Julkaisuskripti](scripts/deploy.sh) eristetyssä paikalliskopiossa | Asennus, tarkistukset, `dist/`, peruspolku, lyhyt commit-tunniste, linkin vaihto, viiden julkaisun säilytys ja palautus toimivat. Tyhjän kohteen palautus ja likaisen työpuun julkaisu estyivät. Tuotantoon ei otettu yhteyttä tässä kokeessa. |

### Paikallinen tarkistus ja GitHub Actions

Aja kehityshaaran puhtaassa työkopiossa Node.js 22:lla.

```bash
npm ci && npm run lint && npm test && npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Avaa [paikallinen versio](http://127.0.0.1:4173/matikkapaja/). Käytä etäkoneella
porttiohjausta. Puhelimelle ja iPadille voit käynnistää esikatselun luotetussa
lähiverkossa omalla kehityskoneella vaihtamalla osoitteeksi sen lähiverkon IP-osoitteen.
Avaa sama IP, portti ja polku laitteella. Sulje esikatselu kokeen jälkeen.

Tarkista [CI:n](.github/workflows/ci.yml) push-ajo toisessa terminaalissa.
Vertaa tuloksen `headSha`-tunnistetta paikalliseen committiin. Tyhjä lista tai toisen
haaran vihreä tarkistus ei todista onnistumista. Pull requestin tarkistus näkyy
seuraavan oikean muutospyynnön Checks-välilehdellä.

```bash
git rev-parse HEAD
gh run list -R TuMe822/oskun-matikkapaja --workflow ci.yml --branch feature/pelitilat \
  --event push --commit "$(git rev-parse HEAD)" --limit 1 --json headSha,status,conclusion,url
```

## Manuaalinen hyväksyntätesti

Tee kopio testilistasta. Kirjaa päivä, commit, laitteen malli, käyttöjärjestelmä,
selainversio, kieli ja suunta. Merkitse jokainen kohta **läpi / virhe / kokeilematta**.
Kirjaa virheestä vaiheet, odotus, havainto, vakavuus ja uusintatestin tulos.
Käytä tyhjää testiprofiilia. Säilytä sama profiili ja osoite koko sarjan ajan.

### Kahdeksan kierrosta

Aloita kolmella ensimmäisellä rivillä tässä järjestyksessä. Palaa joka kierroksen
jälkeen etusivulle ja lataa sivu uudelleen. Ratkaise muut kuin erikseen mainitut
laskut oikein ilman apua. Viimeisessä sarakkeessa ovat tämän tarkistuksen
Chromium-tulokset, joihin voit verrata omaa havaintoasi.

| Tila | Tee näin ja tarkista | Chromium |
|---|---|---|
| Mestarikoe / Mastery test | Valitse taulu 8. Vastaa vain laskuun 7 × 8 väärin, esimerkiksi 0. Kaikki kymmenen laskua tulevat kerran. Ei vihjeitä eikä uusintaa. Lopussa kerrattavana 7 × 8 = 56. | 9/10 · 90 p |
| Päivän harjoitus / Today's practice | Käytä etusivun oikopolkua. Edellisen virheen perusteella ensimmäinen lasku on 7 × 8. Vastaa nyt 56. | 10/10 · 100 p |
| Vaikeat laskut / Tricky sums | Valitse tilavalikosta. Vastaa ensimmäiseen laskuun 7 × 8 ensin 0 ja vihjeen jälkeen 56. Uusinta lasketaan yhdeksi laskuksi. | 10/10 · 97 p |
| Oskun haaste / Osku's challenge | Valitse 20 laskua. Merkitse toinen tekijä muistiin. Kummassakin kymmenikössä taulut 1–10 esiintyvät kerran, laskuparit ovat eri. | 20/20 · 200 p |
| Sekaharjoittelu / Mixed practice | Valitse 10 laskua. Tauluvalintaa ei ole. Saat kymmenen eri laskuparia. Toistuva kertotaulu on sallittu. | 10/10 · 100 p |
| Harjoittele / Practise | Valitse taulu 8 ja 10 laskua. Kerroin 1–10 esiintyy kerran. Kokeile erikseen 20 laskun uusintaa, jossa taulu käydään kahdesti. | 10/10 · 100 p |
| Opi / Learn | Valitse taulu 8. Vertaa ryhmiä, summaa, hyppyjä, naapuria, kääntämistä ja tarinaa. Kokeile itse etenee 1 × 8 … 10 × 8. Palaa lopuksi samaan esimerkkiin. | 10/10 · 100 p |
| Pikahaaste / Speed challenge | Valitse 30 s. Vastaa kerran oikein, jätä seuraava syöte lähettämättä. Ajan päätyttyä vain valmis lasku näkyy tuloksessa. | 1/1 · 10 p |

**Historian tarkistus.** Tee ylimääräiset kierrokset vasta tämän jälkeen.
Jos käytät selaimen kehittäjätyökaluja, tarkista testiprofiilin Storage-näkymässä
`om1-history-v1` ennen latausta ja sen jälkeen. Yllä olevan sarjan yritysmäärät
ovat 10, 20, 31, 51, 61, 71, 81 ja 82. Valitse FI, avaa Harjoitteluhistoria ja
peruuta tyhjennys. Vastausten pitää säilyä. Vahvista tyhjennys vain testiprofiilissa.
Historia poistuu, kieli säilyy ja uusi kierros toimii.

### Laitteet, kieli ja saavutettavuus

- [ ] **iPad, Safari.** Toista tilat pysty- ja vaakasuunnassa. Ensimmäinen napautus
  toimii, valitun tilan uusi painallus säilyttää valinnan, nopea toinen OK ei lähetä
  lisävastausta. Käännä laite kesken kierroksen. Tarkista isot kosketusalueet
  (tavoite 56 px), pitkä vihje ja tulossivun painikkeet. Kokeile ulkoisella
  näppäimistöllä numeroita, Backspacea, Enteriä ja tuloksista palaamista.
- [ ] **iPhone, Safari ja Chrome erikseen.** Näytä selaimen alapalkki. Tarkista
  Aloita, OK, Jatka ja paluu tuloksista myös pienellä näytöllä. Kokeile Opi-tilassa
  10 × 10 = 100, kaikkia kolmea vihjettä ja pyyhkimistä. Ei vaakavieritystä,
  leikkautuneita nimiä tai tahatonta zoomausta. Kosketusalueiden tavoite on 48 px.
- [ ] **Palaute ja pisteet.** Testaa tyhjä OK, yksi virhe ja uusinta, kaksi virhettä
  ja Jatka. Oikeasta saa vihjeiden mukaan 10/7/5/3 pistettä. Kahdesta virheestä saa
  nollan. Uusi kierros alkaa nollasta. Lopeta vie kotiin säilyttäen lähetetyt yritykset.
- [ ] **Aika.** Tarkista 60 s oletus sekä 30 ja 120 s. Vie selain taustalle, palaa
  ennen aikarajaa ja toisella kerralla sen jälkeen. Aika kuluu taustalla ja
  palautteen aikana. Myöhästynyt vastaus ei kasvata pisteitä.
- [ ] **Kielet.** Vaihda FI → EN → FI. Lataa sivu välillä uudelleen. Tarkista
  otsikot, ohjeet, vihjeet, tulokset ja tyhjennyksen vahvistus molemmilla kielillä.
- [ ] **VoiceOver, Safari.** Ota VoiceOver käyttöön laitteen käyttöapuvalikosta.
  Etene pyyhkäisemällä oikealle ja vasemmalle, aktivoi kaksoisnapautuksella.
  Tarkista nimet, valittu kieli ja tila, lasku, oma vastaus, numerot, Pyyhi ja OK.
  Uuden laskun, virheen ja vihjeen pitää olla ymmärrettävissä ilman näyttöä.
- [ ] **VoiceOver, lopetus.** Tarkista, ettei ajastin keskeytä puhetta joka sekunti.
  Kuuntele tulosotsikko, pisteet ja Mestarikokeen kerrattavat laskut. Tarkista
  tyhjennyksen varoitus, alkukohdistus Peruuta-painikkeessa, kohdistuksen paluu
  ja vahvistuksen jälkeinen tilaviesti.
- [ ] **Lasten kokeilu.** Käytä [havaintolomaketta](docs/havaintolomake.md).
  Dokumentoi vain toteutuneet kokeilut ja tunnisteettomat käytettävyyshavainnot.

## Julkaisu hyväksynnän jälkeen

**Aja seuraavat vaiheet vasta Tuomaksen hyväksynnällä.** Tarkista ensin tehtävien
#6, #16, #17 ja #32 päätökset sekä hyväksytty commit. Varmista GitHubin
kirjoitusoikeus, SSH-avaimen saatavuus, `gh auth status` ja Node.js 22.
Käytä palvelimen alkuperäistä `main`-työpuuta. Kehityshaara on eri työpuussa.
Komennot pysähtyvät virheeseen. Selvitä syy ennen jatkamista. Älä käytä pakkopushia.

### 1. Yhdistä hyväksytty kehityshaara ja numeroi versio

Tarkistushetkellä `package.json`, `package-lock.json` ja lukitustiedoston juuripaketti
ovat versiossa `0.0.0`. README:n 1.0 tarkoittaa kurssiversiota. Harjoituksessa
`npm version` päivitti vain nämä kaksi tiedostoa ja jätti tagin luomatta.
Alla oleva yhdistäminen onnistuu vain, jos mainin voi siirtää suoraan eteenpäin.
Jos haarat ovat eriytyneet tai paikallinen kehityshaara on GitHubia edellä, pysähdy.

```bash
bash <<'BASH'
set -euo pipefail
cd "$HOME/projects/oskun-matikkapaja"
repo=TuMe822/oskun-matikkapaja
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)"
git fetch origin --tags
test -z "$(git tag --list v1.0.0)"
candidate=$(git rev-parse origin/feature/pelitilat)
test "$(git rev-parse feature/pelitilat)" = "$candidate"
test "$(gh run list -R "$repo" --workflow ci.yml --branch feature/pelitilat \
  --event push --commit "$candidate" --limit 1 --json conclusion --jq '.[0].conclusion')" = success
git merge --ff-only origin/main
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
git merge --ff-only "$candidate"
test "$(git rev-parse HEAD)" = "$candidate"
npm version 1.0.0 --no-git-tag-version
npm ci
npm run lint && npm test && npm run build || exit 1
git add -- package.json package-lock.json
git diff --cached --check
git diff --cached --stat
git commit -m "chore: merkitse kurssiversioksi 1.0.0 (#36)" -- package.json package-lock.json
git push origin refs/heads/main:refs/heads/main
BASH
```

### 2. Odota mainin CI ja merkitse sama commit tagilla

Jos ajo ei näy minuutissa, tarkista [Actions](https://github.com/TuMe822/oskun-matikkapaja/actions).
Tarkista myös tagin pushin käynnistämä ajo ennen julkaisua. Jos tagi on jo olemassa,
tarkista sen kohde ennen jatkamista. Julkaistua tagia ei siirretä.

```bash
bash <<'BASH'
set -euo pipefail
cd "$HOME/projects/oskun-matikkapaja"
repo=TuMe822/oskun-matikkapaja
test "$(git branch --show-current)" = main
test -z "$(git status --porcelain)"
git fetch origin --tags
sha=$(git rev-parse HEAD)
test "$sha" = "$(git rev-parse origin/main)"
node -e 'const l=require("./package-lock.json"); for(const p of [require("./package.json"),l,l.packages[""]]) require("node:assert/strict").equal(p.version,"1.0.0")'
wait_for_ci() {
  local ref=$1 id=""
  for attempt in {1..12}; do
    id=$(gh run list -R "$repo" --workflow ci.yml --branch "$ref" --event push \
      --commit "$sha" --limit 1 --json databaseId --jq '.[0].databaseId // empty')
    if [ -n "$id" ]; then break; fi
    sleep 5
  done
  test -n "$id"
  gh run watch "$id" -R "$repo" --exit-status
  gh run view "$id" -R "$repo" --json headSha,conclusion,url
  test "$(gh run view "$id" -R "$repo" --json conclusion --jq .conclusion)" = success
}
wait_for_ci main
git tag -a v1.0.0 "$sha" -m "Oskun Matikkapaja 1.0.0"
git push origin refs/tags/v1.0.0
wait_for_ci v1.0.0
BASH
```

### 3. Julkaise ja tarkista tiedostot

[Skripti](scripts/deploy.sh) edellyttää puhdasta mainia, joka vastaa GitHubin
mainia. Se asentaa riippuvuudet, ajaa lintin, testit ja käännöksen, kopioi
`dist/`-hakemiston, kirjoittaa lyhyen Git-tunnisteen ja vaihtaa symbolisen linkin.
Viisi uusinta julkaisua säilyy. Nykyinen peruspolku `/matikkapaja/` ja
[Nginx-reititys](deploy/nginx.conf) sopivat sovellukseen. Tietokantamuutoksia ei tarvita.

Kirjaa talteen tulostuva edellinen tunniste ja julkaisukansio. Tarkista ennen ajoa,
että linkki osoittaa uusimpaan toimivaan julkaisuun. Skriptin lopun HTTP-varoitus
ei keskeytä julkaisua, joten tee vertailut myös itse.

```bash
bash <<'BASH'
set -euo pipefail
cd "$HOME/projects/oskun-matikkapaja"
unset DEPLOY_ROOT DEPLOY_URL
base=https://3lm.fi/matikkapaja
link=/var/www/oskun-matikkapaja/public/matikkapaja
test "$(git rev-parse HEAD)" = "$(git rev-parse 'v1.0.0^{commit}')"
test "$(git ls-remote origin 'refs/tags/v1.0.0^{}' | cut -f1)" = "$(git rev-parse HEAD)"
readlink "$link"
before=$(curl -fsS "$base/version.txt")
echo "Previous version: $before"
test "$before" = "$(cat "$link/version.txt")"
bash scripts/deploy.sh
test "$(curl -fsS "$base/version.txt")" = "$(git rev-parse --short HEAD)"
curl -fsS "$base/" | cmp - dist/index.html
curl -fsS "$base/play?mode=daily" | cmp - dist/index.html
for asset in dist/assets/*; do
  curl -fsS "$base/assets/$(basename "$asset")" | cmp - "$asset"
done
BASH
```

### Julkaisun jälkeinen savutestaus

1. Avaa [etusivu](https://3lm.fi/matikkapaja/) erillisellä testiprofiililla.
   Tarkista Oskun kuva, tyylit, kahdeksan tilaa, FI/EN ja kielivalinnan säilyminen.
2. Avaa [Päivän harjoitus](https://3lm.fi/matikkapaja/play?mode=daily)
   suoraan ja lataa uudelleen. Ratkaise lasku, kokeile virhettä, vihjettä ja uusintaa.
   Tarkista tulokset sekä paluu etusivulle.
3. Tarkista puhelimella OK, 30 sekunnin Pikahaaste ja tulokset. Tarkista testiprofiilissa
   historian tyhjennyksen peruminen. Varmista, ettei konsoliin tai verkkoon jää virheitä.
4. Kirjaa #36:een tagi, Git-tunniste, Actions-ajon linkki, `version.txt` ja havaittu
   savutestin tulos. Sulje vasta, kun GitHubin tagi ja toimiva julkaisu vastaavat toisiaan.

### Palautus virhetilanteessa

Jos uusi versio on jo käytössä ja estää pelaamisen, palauta edellinen julkaisu.
Jos linkki ei vaihtunut, selvitä virhe ennen palautusta. Skripti valitsee
aikajärjestyksessä nykyistä edeltävän säilyneen kansion. Tarkista ensin, että se
on yllä kirjattu toimiva julkaisu. Jos edeltäjää ei ole tai se on väärä, pysähdy.

```bash
bash <<'BASH'
set -euo pipefail
cd "$HOME/projects/oskun-matikkapaja"
unset DEPLOY_ROOT DEPLOY_URL
link=/var/www/oskun-matikkapaja/public/matikkapaja
test "$(cat "$link/version.txt")" = "$(git rev-parse --short 'v1.0.0^{commit}')"
bash scripts/deploy.sh --rollback
readlink "$link"
restored=$(curl -fsS https://3lm.fi/matikkapaja/version.txt)
echo "Restored version: $restored"
test "$restored" = "$(cat "$link/version.txt")"
curl -fsS https://3lm.fi/matikkapaja/ | cmp - "$link/index.html"
BASH
```

Vertaa palautettua tunnistetta ja kansiota ennen julkaisua kirjattuihin tietoihin.
Kokeile etusivua ja harjoitusta palautetun version ominaisuuksilla. Kirjaa vika ja
palautus #36:een. Palautus vaihtaa vain palvelimen linkin. Git-historia, tagi ja
selainhistoria säilyvät. Korjaus tehdään uutena testattuna muutoksena.

## QA-001 – matalan vaakanäkymän korjaus

Manuaalinen ilmoitus: iPhone ja iPad Mini toimivat pystyssä. Molemmissa vaakanäkymässä osa harjoituksen painikkeista jäi näkymän alle. iPad Prota ei testattu.

**Automaattisen tarkistuksen rajaus.** Paikallinen Chromium 156, matkapuhelin- ja kosketussimulaatio, 26 näkymäprofiilia kahdella kielellä. Profiilit kattoivat iPhone SE:n kokoisen 320 × 568 pystynäkymän, 812 × 284 vaakanäkymän turva-alueella, tavalliset iPhone-koot, iPad Minin 744 × 1133 ja 1133 × 744 sekä iPad Pron 1024 × 1366 ja 1366 × 1024. Lisäksi tarkistin 740 × 290 matalan näkymän, selaimen työkalupalkkia vastaavia pienempiä korkeuksia ja safe area -sisennyksiä. Kullakin profiililla käytiin etusivu, historian vahvistus, tilavalikko, Opi-esimerkit, kaikki kahdeksan harjoitustilaa, vihje/palaute sekä tulokset. Kosketuspainikkeiden vähimmäiskoko tarkistettiin 48 px puhelimella ja 56 px tabletilla. Testi etsi vaaka-ylitykset, peittyneet tai mahdottomasti saavutettavat painikkeet, puuttuvat nimitekstit ja laskun rivittymisen.

**Tulos.** Korjauksen jälkeen Chromium tarkisti 26 × 2 profiilia, 32 näkymää profiilissa, kaikkiaan 3 224 näkymää ja 39 988 painiketta. Nolla löydettyä virhettä. Näkymästä riippuen osa matalista näytöistä edellyttää pystysuuntaista vieritystä. Numeronäppäimistön OK ja pelin poistumispainike säilyivät näkyvinä. Toiminnot, kuten Seuraava vihje ja oppimisvaihtoehdot, olivat saavutettavissa vierittämällä. 812 × 284 -profiilin alin renderöity sisältö ylitti näkymän 40 px ja 740 × 290 -profiilin 33 px retry-tilassa. Tämä on hyväksyttyä, kun sisältö pysyy vieritettävänä.

Sama automaattinen tarkistin ajettuna ennen korjausta löysi 98 kosketustoiminnon näkyvyys- tai saavutettavuusvirhettä ja pitkän vihjeen jälkeisiä poikkauksia OK-painikkeeseen. Pystyasennon 10 profiilia molemmilla kielillä jäivät muuttumattomiksi testin löydösten osalta.

Mitatun 26 profiilin ja tulosten automaattinen tiedosto syntyy vain tilapäisenä QA-ajona eikä kuulu sovelluksen riippuvuuksiin. WebKit/Safari- ja fyysisen laitteen uusintatestausta ei tehty. VoiceOveria kokeiltiin, mutta kattava VoiceOver-testaus siirretään jatkokehitykseen. Historiatallennuksen säilymistä ja mukautuvaa oppimista ei varmistettu lyhyessä manuaalisessa testissä. Niiden automaattiset tulokset ovat [aiemmassa hyväksyntäraportissa](FINAL_ACCEPTANCE.md). iPad Prota ei kokeiltu fyysisellä laitteella.

**Fyysisten laitteiden uusintatestaus on Tuomaksella.** Merkitse QA-001 valmiiksi vasta, kun iPhonen ja iPad Minin vaakatila sekä pystyasennon vertailu on tarkistettu nykyisestä kehitysversiosta. iPad Pro ja laajennettu VoiceOver-testaus ovat erillisiä jatkokehitystehtäviä.

## QA-001 hyväksyntä ja QA-002 välistys

Tuomas hyväksyi QA-001:n vaakatilan fyysisessä laitetestauksessa arvosanalla 5/5. QA-002:ssa `.page.practice`-näkymän automaattinen `margin-top:auto` jätti tyhjää ennen näppäimistöä. Se poistettiin. Harjoituksen elementtiväli ja numeronäppäimistön väli ovat 8 px. Kosketuspainikkeiden koot ja QA-001:n vaakatila säilyvät.

Chromium 156 tarkisti QA-002:n jälkeen 26 näyttöprofiilia kahdella kielellä, 3 224 näkymää ja 39 988 painiketta. Nolla löydettyä virhettä. Lint, Vitest 190/190 (17 tiedostoa), TypeScript ja build läpäisivät. Safari uusintatestaus kuuluu fyysiseen laitetestaukseen.


## QA-002 fyysinen hyväksyntä

Tuomas hyväksyi QA-002:n manuaalisen testauksen perusteella. QA-001:n vaakasuunnan asettelu säilytetään. Automaattisen Chromium-simulaation sekä lint-, Vitest-, TypeScript- ja build-tulokset ovat edellisessä osassa. Kattavaa VoiceOver-testausta ei tehty, ja se siirretään jatkokehitykseen. Suoritushistorian säilymistä ja mukautuvaa oppimista ei varmistettu lyhyessä manuaalisessa kokeessa. Niiden automaattiset tulokset löytyvät aiemmasta hyväksyntäosiosta. Lasten käyttäjätestien tuloksia ei kirjata ilman erillistä havaintoaineistoa.
