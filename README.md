# Oskun Matikkapaja 1.0.0

Oskun Matikkapajassa lapsi harjoittelee kertotauluja 1–10 omaan tahtiin. Kun lasku tuntuu
vaikealta, Osku näyttää eri tapoja ratkaista se. Sovellus toimii selaimessa suomeksi ja
englanniksi ilman kirjautumista.

**Tuomas Alanko** · SAMKin ohjelmistokehityskurssin yksilöprojekti

[Avaa Matikkapaja](https://3lm.fi/matikkapaja/) ·
[GitHub Projects](https://github.com/users/TuMe822/projects/5) ·
[Figma-prototyyppi](https://www.figma.com/proto/1mNLzMm8b4ABe2STs6FAGT/Oskun-Matikkapaja-1.0-%E2%80%93-prototyyppi?scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&node-id=4-2&starting-point-node-id=4%3A2&show-proto-sidebar=1) ·
[Vanha versio 0.3.3](https://3lm.fi/matikkapaja-old/)

Sovelluslinkki avaa julkaistun version. Tämän Git-version voi kokeilla
[paikallisesti](#kehitys). [Version 1.0.0 hyväksyntäohje](FINAL_ACCEPTANCE.md)
sisältää testitulokset, laitetestit ja julkaisuvaiheet.

![Etusivulla voi vaihtaa kieltä, aloittaa harjoituksen tai avata harjoitteluhistorian.](docs/etusivu.png)

Osku-hahmo © Tuomas Alanko

## Käyttöohje

1. Valitse etusivulta **FI** tai **EN**. Voit aloittaa heti painamalla **Päivän harjoitus**.
   Saat kymmenen laskua. Osku valitsee mukaan kertausta ja uutta.
2. Jos haluat harjoitella tiettyä kertotaulua, paina **Valitse harjoitus** ja valitse
   **Harjoittele**. Valitse esimerkiksi 7:n kertotaulu ja 10 laskua. Paina **Aloita**.
   **Sekaharjoittelu** arpoo laskut kaikista tauluista.
3. Näppäile vastaus ja paina **OK**. Voit myös kirjoittaa vastauksen näppäimistöllä ja painaa
   Enteriä. Voit poistaa viimeisen numeron pyyhintäpainikkeella tai Backspace-näppäimellä.
4. Jos tarvitset apua, paina **Vihje**. Esimerkiksi laskussa 3 × 7 Osku näyttää ensin
   yhteenlaskun 7 + 7 + 7. Lisää apua saat painamalla **Seuraava vihje**.
5. Ensimmäisen virheen jälkeen saat yrittää uudestaan vihjeen kanssa. Toisen virheen jälkeen
   Osku näyttää oikean vastauksen. Kun olet valmis, paina **Jatka**.
6. Lopussa näet oikeiden vastausten määrän ja pisteet. **Harjoittele uudestaan** aloittaa
   uuden kierroksen samoilla asetuksilla. **Etusivulle** vie takaisin alkuun.

| Oikeaan vastaukseen käytetyt vihjeet | 0 | 1 | 2 | 3 |
|---|---:|---:|---:|---:|
| Pisteet | 10 | 7 | 5 | 3 |

Kahden virheen jälkeen laskusta saa nolla pistettä. Jokainen lasku lasketaan tulokseen kerran.
**Mestarikokeessa** vastaat kerran ilman vihjeitä ja saat palautteen kokeen lopuksi.
**Lopeta** vie kesken harjoituksen etusivulle. Jo lähetetyt vastaukset jäävät historiaan,
jos selain sallii tallennuksen.

**Kielivalinta** tallentuu selaimen paikalliseen tallennustilaan avaimella `om1-lang`, jos
selain sallii sen. Ilman tallennettua valintaa englanninkielinen selain avaa sovelluksen
englanniksi ja muut selaimet suomeksi.

### Minkä harjoituksen valitsen?

| Pelitila | Mitä pääset tekemään? |
|---|---|
| Opi | Tutki yhtä taulua kuudella tavalla. Kokeile sitten sen laskuja järjestyksessä. |
| Harjoittele | Valitse yksi taulu ja 10 tai 20 laskua. Jokainen lasku tulee kerran ennen uutta sekoitusta. |
| Sekaharjoittelu | Saat 10 tai 20 eri laskua kaikkien sadan laskun joukosta. Samasta taulusta voi tulla useita. |
| Oskun haaste | Kokeile kaikkia tauluja. Kymmenessä laskussa on yksi jokaisesta taulusta, kahdessakymmenessä kaksi eri laskua jokaisesta. |
| Pikahaaste | Laske niin monta kuin ehdit 30, 60 tai 120 sekunnissa. |
| Vaikeat laskut | Harjoittele kymmenen laskua. Osku suosii niitä, joissa olet tarvinnut apua tai tehnyt virheitä. |
| Päivän harjoitus | Saat kymmenen laskun yhdistelmän tuttuja, haastavia ja uusia laskuja. Voit pelata monta kertaa päivässä. |
| Mestarikoe | Kokeile, miten yksi taulu sujuu ilman apua. Tarkista kerrattavat laskut lopuksi. |

Jos esimerkiksi 7 × 8 meni Mestarikokeessa väärin, Osku voi kysyä sitä uudelleen
Vaikeissa laskuissa tai Päivän harjoituksessa. Laskua 8 × 7 harjoitellaan erikseen.
Ilman aiempia vastauksia Osku aloittaa arvonnalla. Jos tarvitset apua, sama lasku voi
tulla myöhemmin samalla kierroksella vastaan vielä kerran.

### Harjoitteluhistoria

Selain säilyttää enintään 1 000 viimeisintä vastausyritystä kaikista pelitiloista yhteensä.
Myös ensimmäinen väärä vastaus säilyy, vaikka lopettaisit ennen uusintaa. Tyhjä vastaus,
pelkkä vihje, Opi-tilan esimerkin katselu tai ajan jälkeen lähetetty vastaus ei lisää historiaa.
Sivun lataaminen uudelleen aloittaa kierroksen alusta. Aiemmat vastaukset eivät vaikuta
kierroksen pisteisiin.

**Sama selainprofiili tarkoittaa yhteistä historiaa.** Sovellus ei erota samalla profiililla
harjoittelevia lapsia. Se ei tallenna käyttäjätunnisteita eikä lähetä vastauksia palvelimelle.
Jos selain estää tallennuksen tai tila loppuu, voit jatkaa pelaamista ja saat tuloksen.
Tallentamatta jääneet vastaukset eivät säily seuraavalle kierrokselle.

Voit poistaa historian etusivulta valitsemalla **Harjoitteluhistoria** → **Tyhjennä historia**.
**Peruuta** säilyttää vastaukset. **Kyllä, tyhjennä** poistaa kaikkien tämän selainprofiilin
käyttäjien harjoitteluhistorian. Poistoa ei voi perua. Kielivalinta säilyy.

### Opi

Valitse **Opi**, kertotaulu ja **Aloita**. Osku näyttää ensin esimerkiksi seiskan taulusta
laskun 3 × 7 = 21. Voit vaihtaa ensimmäistä lukua välillä 1–10 ja tutkia samaa laskua
kuudella tavalla.

| Selitys | Esimerkki laskusta 3 × 7 |
|---|---|
| Ryhmät | Kolme ryhmää, kussakin seitsemän palloa |
| Summa | 7 + 7 + 7 = 21 |
| Hypyt | 0 → 7 → 14 → 21 |
| Naapuri | 2 × 7 = 14, joten 14 + 7 = 21 |
| Käännä | 7 × 3 = 21 |
| Tarina | Osku kävelee 7 km päivässä ja kolmessa päivässä yhteensä 21 km. |

Esimerkkejä voi katsella omaan tahtiin. **Kokeile itse** aloittaa valitun taulun kymmenen
laskua järjestyksessä, esimerkiksi 1 × 7, 2 × 7 ja niin edelleen. Edellinen vastaus auttaa
seuraavan laskun ratkaisemisessa. Vihjeet, palaute ja pisteet toimivat kuten Harjoittele-tilassa.
Tuloksista pääset takaisin samaan esimerkkiin tai etusivulle.

### Pikahaaste

Valitse **Pikahaaste** ja ajaksi 30, 60 tai 120 sekuntia. Oletus on 60 sekuntia.
Kun painat **Aloita**, näet ensimmäisen laskun ja jäljellä olevan ajan. Laskuja tulee
kaikista tauluista 1–10 niin kauan kuin aikaa riittää. Saat samat vihjeet ja kaksi
yritystä kuin Harjoittele-tilassa.

Kello käy myös palautteen, **Jatka**-painikkeen odottamisen ja välilehden vaihdon aikana.
Lähetä vastaus ennen ajan loppumista painamalla **OK** tai Enteriä. Ajan päättyessä
näet heti tulokset. Oikea vastaus lasketaan mukaan, vaikka Oskun kehu olisi vielä
näkyvissä. Myös kahteen virheeseen päättynyt lasku on valmis. Keskeneräinen lasku
jää tuloksen ulkopuolelle. **Uusi pikahaaste** aloittaa samanpituisen kierroksen
nollasta.

### Mestarikoe

Valitse **Mestarikoe**, kertotaulu ja **Aloita**. Saat taulun kaikki kymmenen laskua
kerran sekoitetussa järjestyksessä. Voit miettiä rauhassa ilman aikarajaa ja korjata
vastaustasi ennen kuin painat **OK** tai Enteriä.

Kokeessa harjoittelun vihjeet ja toinen yritys jäävät pois, jotta pääset kokeilemaan,
mitkä laskut sujuvat jo omin avuin. Jokainen lähetetty vastaus vie heti eteenpäin.
Tyhjä vastaus ei kuluta yritystä.

Lopussa näet oikeiden vastausten määrän ja pisteet. Oikeasta vastauksesta saa 10 pistettä
ja väärästä 0. **Kerrataan vielä** näyttää ne laskut oikeine vastauksineen, joita kannattaa
harjoitella. Kun kaikki menivät oikein, Osku kertoo siitä. Tulos koskee tätä kierrosta.
**Uusi koe** sekoittaa saman taulun laskut uudelleen ja aloittaa pisteet nollasta.

## Kehitys

Käytä Node.js 22:ta ja npm:ää. Aja komennot projektin juurihakemistossa.

    npm ci               # asenna package-lock.jsonin mukaiset riippuvuudet
    npm run dev          # http://localhost:5173/matikkapaja/
    npm test             # testit kerran
    npm run test:watch   # testit aina tallennettaessa
    npm run lint
    npm run build

## Tekninen toteutus

Sovellus on React 19:llä ja TypeScriptillä toteutettu selainsovellus. Vite rakentaa
julkaistavat tiedostot hakemistoon `dist/`. React Router käyttää Viten määrittelemää
peruspolkua `/matikkapaja/`, joten myös suorat linkit harjoituksiin toimivat sen alla.

```mermaid
flowchart TD
    Home[Etusivu] -->|Valitse harjoitus| Modes[Tilan ja asetusten valinta]
    Home -->|Päivän harjoitus| Play[Pelireitti]
    Modes -->|Aloita| Play
    Play -->|Opi| Learn[Esimerkit]
    Learn -->|Kokeile itse| Practice
    Play -->|practicePlan, speedPlan tai masteryPlan| Practice[Harjoitusnäkymä]
    Practice -->|Vastaus tai vihjepyyntö| Session[Harjoitusistunto]
    Practice -->|Hyväksytty vastausyritys| History[Paikallinen harjoitteluhistoria]
    Home -->|Vahvistettu tyhjennys| History
    Practice -->|Pikahaasteen aika loppuu| Session
    Session -->|Kierroksen yritykset| Picker[Laskujen valinta]
    History -->|Aiemmat yritykset kahdessa mukautuvassa tilassa| Picker
    Picker -->|Seuraava lasku| Session
    Session -->|Yritykset| Score[Pisteytys]
    Score -->|Yhteenveto| Results[Tulossivu]
    Results -->|Harjoittele uudestaan| Practice
    Results -->|Takaisin esimerkkeihin| Learn
```

| Sijainti | Tehtävä |
|---|---|
| [src/App.tsx](src/App.tsx) ja [src/pages/](src/pages/) | Reititys, etusivu, valinnat, harjoittelu ja tulokset |
| [src/modes.ts](src/modes.ts) | Pelitilojen asetukset sekä laskumäärän, ajan ja kertotaulujen tarkistus |
| [src/components/](src/components/) | Osku, numeronäppäimistö, kuvakkeet, valintapainikkeet ja vihjetekstien muodostus |
| [src/i18n/](src/i18n/) | Kielivalinta, suomen- ja englanninkieliset tekstit ja paikkamerkit |
| [src/engine/](src/engine/) | Laskut, vastausten tarkistus, harjoitusistunto, vihjeet ja pisteet |
| [src/history.ts](src/history.ts) | Selainprofiilin yrityshistorian tarkistus, tallennus ja tyhjennys |

### Oppimismoottori

Moottorin [julkinen rajapinta](src/engine/index.ts) on puhdasta TypeScriptiä. Sillä ei ole
riippuvuutta Reactista tai selaimen rajapinnoista.

- **Laskujen valinta.** `Picker.next(history)` palauttaa seuraavan laskun. `createBagPicker`
  sekoittaa laskut ja käy kaikki läpi ennen uutta sekoitusta. Istunnon sisällä sama
  lasku ei tule kahdesti peräkkäin edes sekoitusten rajalla. Opi-tilan `createOrderedPicker`
  säilyttää taulun järjestyksen. Oskun haasteen `createChallengePicker` arpoo taulujen
  järjestyksen ja pitää jokaisen taulun laskut omassa arvontajoukossaan.
- **Harjoitusistunto.** `createSession` luo tavallisen olion, jonka käyttöliittymä säilyttää
  harjoituksen ajan. Tapahtumankäsittelijät vievät harjoitusta eteenpäin. Reactin uusi
  renderöinti ei kuluta laskua tai yritystä. Pikahaasteessa laskumäärää ei rajata.
  [Ajastin](src/pages/useCountdown.ts) tarkistaa aikarajan myös vastattaessa ja sivulle
  palattaessa, joten selaimen viivästynyt päivitys ei anna lisäaikaa.
- **Vastausyritykset.** Jokaisesta kelvollisesta vastauksesta syntyy `Attempt`, johon kuuluvat
  lasku, annettu vastaus, oikeellisuus, vihjeiden määrä, yritysnumero ja aikatiedot.
  `final` merkitsee laskun viimeisen yrityksen. Näin uusintayritys ei kasvata laskumäärää.
  Uuden laskun vastausaika alkaa edellisen palautteen päätyttyä.

### Mukautuva harjoittelu

[Valitsin](src/engine/adaptive.ts) yhdistää kierroksen alussa luetun historian ja
meneillään olevan istunnon yritykset. Yksi vastaus tulee mukaan vain kerran. Jos
tallennus on estetty, valitsin voi yhä hyödyntää tämän kierroksen vastauksia.
Kaikki tilat kerryttävät historiaa. Aiemmat vastaukset ohjaavat valintaa kahdessa tilassa.

| Tila | Haastavia laskuja | Kertausta | Uusia laskuja |
|---|---:|---:|---:|
| Päivän harjoitus | 4 | 3 | 3 |
| Vaikeat laskut | 8 | 1 | 1 |

Luvut ovat tavoitteita. Kun sopivia laskuja ei ole, valitsin täydentää kierrosta
uusilla tai kerrattavilla laskuilla. Aiemmin apua vaatinut lasku voi palata samalla
kierroksella kerran, kun välissä on ollut vähintään kolme muuta laskua.

- **Oikeellisuus ja vihjeet.** Laskun viidestä viimeisestä suorituksesta tuorein saa
  suurimman painon. Ensimmäinen yritys ja uusinta muodostavat yhden suorituksen.
  Kesken jäänyt ensimmäinen virhe otetaan huomioon. Lopullinen virhe painaa eniten.
- **Sujuvuus.** Kolme perättäistä oikeaa vastausta ilman vihjettä tai uusintaa
  merkitsee laskun sujuvaksi. Yksi lipsahdus säilyttää arvion. Se muuttuu, jos
  apua tai korjausta tarvitaan kahdesti kolmen viimeisen suorituksen aikana.
- **Vastausaika.** Vertailukohta on vähintään viiden oman itsenäisen onnistumisen
  mediaani. Nolla-ajat ja yli minuutin tauot ohitetaan. Jos kahdessa kolmesta viimeisestä laskukerrasta
  itsenäinen vastaus kestää yli puolitoista kertaa oman mediaanin verran, Osku
  valitsee laskun hieman useammin. Aika ei laske pisteitä eikä muuta sujuvuusarviota.
- **Kertaus.** Tavoiteväli on sujuville laskuille seitsemän vuorokautta ja muille
  yksi vuorokausi. Eniten tavoitevälin ylittänyt lasku on kertausta valittaessa
  ensimmäinen. Tasatilanteet arvotaan.

Valintasäännöt ovat tämän haaran kokeiluasetuksia. Ne perustuvat saman selainprofiilin
vastauksiin. Pysyviä osaamistasoja tai kaikille yhteistä laskujen vaikeusjärjestystä ei ole.

### Paikallinen tallennus

Harjoitusnäkymä tallentaa `session.submit`-kutsun palauttaman yrityksen ja pelitilan
heti lähetyksen yhteydessä. Selaimen `localStorage`-avain `om1-history-v1` sisältää
yritykset kirjausjärjestyksessä. Seuraava yritys korvaa vanhimman, kun raja täyttyy.
Laskut 7 × 8 ja 8 × 7 säilyvät erillisinä. Pisteet näytetään kierroksen lopuksi.
Historiaan ei tallennu kierrostunnistetta, valittua aikarajaa eikä loppupisteitä.
Aiemman kierroksen tulossivua ei voi avata uudelleen.

Lukeminen ohittaa virheelliset tietueet. Jos koko sisältö on rikki tai ylittää 256 000
merkkiä, historia alkaa seuraavasta onnistuneesta kirjauksesta. Jos selain estää lukemisen,
sovellus jättää vanhan historian koskematta. Samanaikaiset kirjoitukset eri välilehdissä
voivat korvata toisensa.

## Testaus

`npm test` ajaa Vitestillä moottorin ja käyttöliittymän testit. Yksittäistä osaa voi testata
esimerkiksi komennolla `npm test -- src/pages/Practice.test.tsx`.

- Moottorin testit tarkistavat muun muassa kertotaulujen rajat, syötteet, arvonnan,
  vihjeiden vaikutuksen pisteisiin ja uusintayritykset. Arvontaa kokeillaan 50 eri siemenellä.
- Testing Libraryn ja jsdomin avulla testataan harjoituksen aloittamista, näppäimistöä,
  palautetta, tulossivua ja kielivalintaa myös silloin, kun tallennus on estetty.
- Opi-tilan testit kattavat kuusi selitystapaa kaikissa tauluissa, suomen ja englannin,
  kierroksen etenemisen sekä paluun tuloksista esimerkkeihin.
- Pikahaasteen testit tarkistavat muun muassa aikavalinnat, vastaamisen aikarajalla,
  ajan loppumisen kesken palautteen tai uusintayrityksen, taustalta paluun ja uuden kierroksen.
- Mestarikokeessa testataan taulun kattavuus, yksi yritys laskua kohti, vihjeiden puuttuminen,
  palautteen ajoitus, kerrattavat laskut, pisteytys ja uusi koe. Testeissä käytetään molempia kieliä.
- Historian testit kattavat kaikki kahdeksan tilaa, uusinnat, keskeytykset, aikarajan,
  tallennusrajan, vioittuneen sisällön, tallennusvirheet ja tyhjennyksen vahvistuksineen.
  [Kokonaisten kierrosten testit](src/pages/History.test.tsx) vertaavat kunkin tilan
  tulosruutua erikseen tallennetuista vastauksista laskettuun tulokseen.
- Mukautuksen testit vertaavat valintoja 50 satunnaissiemenellä, tarkistavat
  kertauksen, vihjeet, oman tahdin ja yksittäisen virheen vaikutuksen sekä seuraavat
  historiasta luettua laskua uuden kierroksen aloitukseen asti.
- Valikosta tuloksiin etenevät testit erottavat yhden taulun, Sekaharjoittelun ja
  Oskun haasteen. Kielitestit tarkistavat paikkamerkit ja kaikki 100 laskua
  kolmella vihjetasolla suomeksi ja englanniksi.
- [GitHub Actions](.github/workflows/ci.yml) ajaa komennot `npm ci`, `npm run lint`,
  `npm test` ja `npm run build` kaikissa pusheissa ja pull requesteissa.
  Samanaikaisista saman commitin push-ajoista tai saman pull requestin tarkistuksista
  uusin jää käyntiin. [Pull requestin tarkistus](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request)
  testaa myös muutosten yhteensopivuutta kohdehaaran kanssa.

## Kurssiversion rajaus ja jatkokehitys

Kurssiversiossa on kahdeksan pelitilaa ja paikallinen harjoitteluhistoria. Eri lasten
tuloksia voi pitää erillään käyttämällä eri selainprofiileja. Asetusten sopivuus
käytännössä arvioidaan iPadilla, iPhonella ja lasten kanssa.
Käytä kokeilussa [tyhjää havaintolomaketta](docs/havaintolomake.md).

Version 2.0 suunnitelmiin kuuluvat seuraavat kokonaisuudet.

- Pelaajakohtainen oppimisen seuranta ja mukautuksen jatkokehitys käyttäjäpalautteen perusteella.
- Käyttäjä- ja perhetilit, Node.js- ja SQLite-pohjainen REST API sekä tulosten synkronointi.
- Offline-harjoittelu ja kotivalikkoon asennettava verkkosovellus (PWA).
- Kokemuspisteet, saavutukset ja osaamiskartta sekä selaintestit Playwrightilla.

Myöhemmin voidaan selvittää myös kaupallisen version mahdollisuuksia.

## Julkaisu

Julkaistu versio 1.0.0 on osoitteessa https://3lm.fi/matikkapaja/.
Julkaisun commit on `06f1c9ca`, ja sama tunniste näkyy [version.txt-tiedostossa](https://3lm.fi/matikkapaja/version.txt).
Annettu Git-tag on `v1.0.0`. Julkaisun tarkistus, savutestaus ja palautusmenettely
löytyvät [hyväksyntäraportista](FINAL_ACCEPTANCE.md#julkaisu-hyväksynnän-jälkeen).

    bash scripts/deploy.sh             # julkaise nykyinen commit
    bash scripts/deploy.sh --rollback  # palaa edelliseen julkaisuun

Skripti julkaisee vain GitHubissa olevan `main`-haaran commitin ja ajaa ensin samat
tarkistukset kuin CI. Jokainen julkaisu on omassa kansiossaan, ja käytössä oleva
vaihdetaan symlinkillä. Viisi uusinta säilytetään. Käytössä oleva versio näkyy
osoitteessa [version.txt](https://3lm.fi/matikkapaja/version.txt). Tiedosto sisältää
julkaistun Git-commitin lyhyen tunnisteen, jota voi verrata komennon `git rev-parse --short HEAD` tulokseen.

Nginx-asetukset ovat tiedostossa `deploy/nginx.conf`. Palvelimelle ne asennetaan näin:

    sudo cp deploy/nginx.conf /etc/nginx/snippets/oskun-matikkapaja.conf
    sudo nginx -t && sudo systemctl reload nginx

Snippetti otetaan käyttöön HTTPS-palvelinlohkon rivillä `include snippets/oskun-matikkapaja.conf;`.

## Käytännöt

- **Kommentit** englanniksi ja lyhyesti: miksi, ei mitä. Laajemmat selitykset tähän tiedostoon.
- **Koodi, testien nimet ja skriptien tulosteet** englanniksi.
- **Sovelluksen tekstit** käännöstiedostoihin suomeksi ja englanniksi, ei suoraan koodiin.
- **Commit-viestit** [Conventional Commits](https://www.conventionalcommits.org/) -muodossa,
  kuvaus suomeksi: `feat: etusivu ja tilan valinta (#11)`. `(#N)` liittää commitin
  issueen, `Closes #N` myös sulkee sen.
- **Yksi commit, yksi asia.** Lint, testit ja build läpi ennen committia.
- **Ei salaisuuksia repoon:** salasanat ja avaimet vain palvelimen ympäristömuuttujiin.

## iPad- ja iPhone-säännöt

Opittu versiosta 0.3.x, jossa nämä aiheuttivat ongelmia kosketuslaitteilla:

1. `touch-action: manipulation` kaikkiin painettaviin elementteihin. Estää
   tuplanapautuksen zoomin, mutta nipistyszoomaus toimii edelleen.
2. Ei `:active`-tilan `transform`- tai `filter`-muutoksia. Safari piirsi painikkeen
   uudelleen kesken napautuksen, ja ensimmäinen painallus katosi.
3. Ei `overflow: hidden` -sääntöä korteissa, joissa on painikkeita, eikä
   `fieldset`-elementtiä painikeryhmissä. Molemmat aiheuttivat saman ongelman.
4. Syöttökentissä vähintään 16 px fontti, muuten iOS zoomaa kenttään.
5. Ei pehmeää vieritystä (smooth scroll) ohjelmallisissa siirroissa.
6. Ei `window.confirm`- tai `prompt`-ikkunoita: oma vahvistusikkuna.
7. Kosketusalueet vähintään 48 px, tabletilla 56 px.
8. Valittu pelitila pysyy valittuna, kun sitä napauttaa uudelleen.
9. Aloita-painike pysyy näkyvissä pienellä näytöllä myös sivua vieritettäessä.

Muutokset testataan oikealla iPadilla ja puhelimella, ei pelkästään selaimen laitenäkymässä.
