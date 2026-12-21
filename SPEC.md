# SPEC — Kijkwijzer (app voor anderen)

Deze app is gestart als kopie van de eigen Kijkwijzer van de eigenaar (oktober 2026), met alles wat daar getest en goed bevonden was. Hieronder wat de app doet.

## Films en series

- **Mijn lijst** met de tabbladen Wil ik zien en Gezien, met per tabblad een korte uitleg. Bij Wil ik zien een knop ✓ Gezien, waarna de app meteen om sterren vraagt; bij Gezien tik je de sterren direct in de lijst aan.
- **Zoeken en toevoegen** met één zoekveld: eerst wat al op je lijst staat (op titel, acteur of notitie), daarna nieuwe titels en acteurs van TMDB. Bij toevoegen kies je + Wil ik zien of ✓ Al gezien.
- **Titelpagina**: bovenaan je eigen dingen (status, sterren, kijkdatum, notitie, voortgang bij series), daarna waar je hem in Nederland kunt kijken, trailer en acteurs. Samen kijken: een uitnodiging delen.
- **Ontdekken** (eigen scherm): trending, bij jouw diensten, en tips op basis van wat je 4 of 5 sterren gaf.
- **Mijn diensten**: per streamingdienst Abonnement, Tonen of Verbergen.

## Vandaag en Deze week

- **Vandaag**: verder kijken (series met voortgang), nieuwe afleveringen, sport vandaag, Vanavond op de NPO (met voorkeuren voor genres en omroepen), Nieuw voor jou (elke dag een recent verschenen titel bij jouw diensten, in jouw smaak). Wie niets met sport heeft, zet in Instellingen bij Weergave 'Sport op Vandaag' uit; op die plek staan dan drie kijktips bij jouw diensten, goed gewaardeerd en in jouw genres, met de waardering in sterren.
- **Deze week**: maandag tot en met zondag, per dag een kaart met sport, nieuwe afleveringen en wat van je lijst op NPO komt. Staat Sport op Vandaag uit, dan staat er geen sport in de week, maar elke avond twee tv-tips (op je genres en omroepen). Onderaan **Daarna**: nieuwe afleveringen en seizoenen van series op je lijst na deze week, tot twee maanden vooruit (volgens TMDB).
- **Vandaag** begint met sport (of, als Sport volgen uit staat, de kijktips bij jouw diensten); Vanavond op de NPO staat onderaan (5 november 2026).

## Sport

- **Voetbal**: schema van je clubs en competities (football-data.org), aangevuld met bekers en Europa League (TheSportsDB), met het precieze ESPN-kanaal bij de Eredivisie, Nations League, EK en WK, en de volgende interland van de landen die je volgt (standaard Oranje).
- **Motorsport** (Formule 1, MotoGP, DTM, GT World Challenge, WEC; zelf te kiezen) en **wielrennen**, met zenders.

## Instellingen

Wat ik heb en volg (diensten, voetbal, tv-tips, sportzenders), backup maken en terugzetten, weergave (donker, licht, 's avonds donker, zoals de telefoon), en de TMDB-sleutel. Standaard gebruikt de app de gedeelde sleutel, zodat nieuwe gebruikers meteen kunnen beginnen; wie wil, vult onder 'Liever je eigen sleutel?' een eigen sleutel in (met uitleg in vier stappen). Haal je die weer weg, dan gebruikt de app weer de gedeelde.

## Welkom, je naam en Instellingen

De eerste keer (lege lijst) opent de app met een paar korte stappen: je voornaam, je streamingdiensten, sport (Sport op Vandaag, sportzenders, voetbal), tv-tips en licht of donker. Met de gedeelde sleutel is er geen sleutelstap; zonder vraagt de app om een eigen sleutel. Overslaan kan altijd, en wie een backup heeft, zet die meteen terug. In Instellingen staat 'Welkomststappen opnieuw doorlopen'. Je naam staat alleen op de telefoon en in je backup en komt terug als 'Goedemiddag, …' onder de kop Vandaag. Instellingen is ingedeeld in rustige kaarten (je naam, Kijken, Sport, Backup, Weergave, Sleutel & over), met per keuze één regel en de uitleg in de opengeklapte regel.

## Eenvoudiger welkom en updates

De welkomststappen stellen alleen de hoofdvragen, elk met een korte uitleg waarom: je naam; welke streamingdiensten je hebt (knoppen om aan te tikken, uit een vaste lijst van twintig); 'Volg je sport?' (Ja of Nee); alleen bij Ja: waar je sport kijkt, met een voetbalclub als optie; en wat je graag op tv ziet. Hele competities, omroepen en licht of donker staan alleen in Instellingen. In de eerste vragen staan zeventien diensten: MUBI, Hayu en CineMember staan alleen in Instellingen.

**Geen sport.** Wie 'Nee' zegt op 'Volg je sport?' (of in Instellingen bij Sport 'Sport volgen' uitzet), ziet nergens meer sport: geen Sport-knop onderin, niets op Vandaag en in Deze week, en de app haalt ook niets meer op over sport. Alleen in Instellingen blijven de sportkeuzes staan; zet je Sport volgen aan, dan komt alles meteen terug. Instellingen toont dezelfde vaste lijst van twintig streamingdiensten.

Het adres van de app blijft altijd https://wfrd1978.github.io/kijkwijzer-app/; elke verbetering komt onder dat adres. Opent iemand de app (of komt hij terug in beeld) en staat er een nieuwe versie klaar, dan laadt de app die meteen zelf, zolang er nog niets is aangetikt. Is iemand al bezig, dan verschijnt de knop 'Nieuwe versie klaar', zodat er nooit iets halverwege wegvalt.

## Backup

Automatisch bewaren in iCloud of Google Drive kan een webapp niet: hij mag op de achtergrond niets naar je cloud sturen, en er is bewust geen eigen server. Daarom maakt de app het backupbestand al klaar zodra je Instellingen opent; één tik op Backup maken opent meteen het deelmenu. Kies Bewaar in Bestanden (iCloud Drive of Google Drive) of de Drive-app; de telefoon onthoudt de map. Na 14 dagen herinnert de app je eraan.

## Live standen

Speelt een wedstrijd die je volgt en heb je de app open, dan vraagt hij elke minuut de stand op en toont hij op Vandaag, in Sport en in Deze week een rood LIVE-label met stand en minuut; na afloop 'Eindstand'. Daarbuiten vraagt hij niets. Aan of uit in Instellingen → Sport → Live standen (standaard aan, gaat mee in de backup). Bron: het scorebord van ESPN, voor alle competities (geen officieel aangeboden dienst; kan zonder aankondiging stoppen, dan blijft alleen de stand weg). Reserve: OpenLigaDB (gratis en open), maar die wordt door vrijwilligers bijgehouden en buiten Duitsland vaak niet tijdens de wedstrijd. Weet een bron de stand niet, dan toont de app geen stand, nooit een verzonnen 0-0. Geen pushmeldingen (daarvoor is een server nodig).

## Op je beginscherm zetten

Opent iemand de app in de browser (niet vanaf het beginscherm), dan komt vóór de welkomststappen eerst 'Zet Kijkwijzer op je beginscherm': kies iPhone/iPad of Android en volg drie korte stappen (zoals in de deelbare boekenapp). De browser en de app op het beginscherm bewaren elk hun eigen lijst; daarom begin je liefst meteen in de app. 'Toch verder in de browser' kan altijd; erboven staat wat dat betekent: de lijst staat dan alleen in die browser, je ziet hem niet terug in de app op je beginscherm, Safari wist hem als je de site ongeveer een week niet opent, en in een privévenster is alles weg zodra je het sluit. Wie op een telefoon in de browser blijft, ziet op Vandaag een kleine herinnering met 'Hoe dan?'.

## Motorsport

Naast Formule 1 een tabblad Motorsport (31 oktober 2026). In Instellingen → Sport → Motorsport kies je de raceklassen: MotoGP, DTM (GT3-auto's), GT World Challenge (GT3, Endurance en Sprint, met de 24 uur van Spa) en WEC (langeafstand, met Le Mans). Het tabblad toont per klasse het eerstvolgende weekend met alle onderdelen in Nederlandse tijd, en de rondes daarna. Op Vandaag staan kwalificaties en races, in Deze week alleen races en sprintraces. GitHub haalt de kalenders elke nacht op bij TheSportsDB (scripts/motorsport.mjs → motorsport.json); lukt een klasse niet, dan blijft de vorige versie staan. Zenders onder voorbehoud: MotoGP Ziggo Sport, DTM en GT World Challenge YouTube, WEC HBO Max. Porsche Supercup en Carrera Cup zitten niet in de gratis gegevens. Staat Sport volgen uit, dan ook geen motorsport.

## Volgende week

Volgende week (31 oktober 2026): bovenaan Deze week twee knoppen, Deze week en Volgende week. Volgende week toont maandag tot en met zondag van de week erna, met dezelfde onderdelen (sport, nieuwe afleveringen, NPO; in de gedeelde app zonder sport de tv-tips, zolang de NPO-gids zo ver vooruit loopt).

## Europees voetbal

Europa League en Conference League (31 oktober 2026): ook als hele competitie te kiezen (Instellingen → Sport → Hele competities). Football-data heeft ze niet gratis; GitHub haalt ze elke nacht bij TheSportsDB op (de ronde van de eerstvolgende wedstrijd en de ronde daarna) en zet ze in voetbal.json. Geeft TheSportsDB een ronde niet compleet (de gratis versie geeft hooguit 50 wedstrijden per ronde, en voorrondes tellen mee), dan het programma van OpenLigaDB (gratis en open), met Duitse clubnamen omgezet naar de gangbare namen en zonder logo's. Een wedstrijd van een van je clubs staat er één keer in. Zender: Ziggo Sport (onder voorbehoud).

## Sportnieuws en Vandaag (november 2026, overgenomen uit de eigen app)

Op Vandaag, onder Sport vandaag, twee koppen van NOS Sport, afgestemd op wat je volgt (clubs, landen, competities, Formule 1, wielrennen); anders het nieuwste algemene sportnieuws. Alleen de letterlijke kop, met 'NOS' en een link naar het hele bericht: dat staat de NOS toe (artikel 7 van de voorwaarden, niet-commercieel). Beeld: het logo van je club, een vrije foto van een bekende coureur of renner van Wikimedia Commons (met maker en licentie), of een tegel per sport. GitHub haalt de koppen elk uur op (scripts/nieuws.mjs → nieuws.json); de schema's alleen 's nachts. Alleen bij Sport volgen aan.

Vandaag: koppen met rechts een korte link (Schema, Meer bij NOS, Mijn lijst, Afstemmen), geen grijze uitlegregels meer, en een serie bij Verder kijken met een nieuwe aflevering krijgt daar een rood label in plaats van een tweede regel. Sport vandaag is één grote kaart (je club, Oranje, een race, …) met daaronder hooguit drie regels, zoals Vanavond op de NPO. Racen heeft een eigen tekening (strepen in de kleur van de klasse, curbstone, grote afkorting) in plaats van de geblokte vlag.

## Formule 1 te kiezen, landen en landentoernooien (november 2026)

Sport heeft drie tabbladen: Voetbal · Motorsport · Wielrennen. Formule 1 staat nu bij Motorsport en is daar aan of uit te zetten (Instellingen → Sport → Motorsport; staat aan voor wie niets koos). In Instellingen → Sport → Landen en toernooien kies je landen (21) en of je alle wedstrijden van de Nations League, het EK of het WK wilt zien. Van elk land de eerstvolgende interland (TheSportsDB, één keer per dag per land); wie nooit landen koos, volgt Oranje. Nations League, EK en WK haalt GitHub 's nachts bij TheSportsDB op. Zenders bij andere landen alleen bij EK en WK (NOS, onder voorbehoud).

## Streamingdiensten (november 2026)

Achttien diensten: Netflix, Netflix Kids, Videoland, NPO Start, NPO Plus, Disney Plus, HBO Max, Prime Video, Apple TV, SkyShowtime, Viaplay, Canal+, NLZIET, KPN, Ziggo TV, Pathé Thuis, Film1 en Rakuten TV. Een dienst daarbuiten blijft alleen zichtbaar als je er Abonnement op had staan.

## Controles

Controle 31 oktober 2026 (onafhankelijk, vier controleurs): geen hoge of middelgrote risico's in beveiliging en privacy; de gedeelde sleutel komt alleen nog uit een afgeschermd geheim. Gerepareerd: nieuwe afleveringen worden in één ronde tegelijk opgehaald en na elke serie bewaard; de controle op een nieuwe versie wacht op internet (ook op een trage verbinding); Ontdekken toont bij een storing meteen een melding; na vegen en Ongedaan maken kloppen de lijst en de tellers, ook na wisselen van tabblad; een net gewijzigde instelling (ook je naam) zit altijd in de backup (dan eventueel met één tik extra); de tekst bij Sport volgen verandert mee. Opgeruimd: oude CSS (oude weekopmaak, oude dienstenlijst, oude kopjes) en een ongebruikte functie.

## Rust en categorieën (november 2026, overgenomen uit de eigen app)

- **Mijn lijst:** een rij categorieën om opzij te vegen (Komedie, Thriller, Drama enz., met aantal), uit de genres van TMDB; die genres staan apart in de opslag van de browser, niet bij de titels en niet in de backup. Na toevoegen vanuit het zoeken is het zoekveld leeg; naar een ander tabblad onderin wist een openstaande zoekterm. 'Ontdek iets nieuws' is een compacte kaart met drie trending posters. Geen uitlegregel en geen dubbel aantal; Toon en Sorteer zonder label.
- **Vandaag:** per blok één keuze. Sport vandaag toont één grote kaart met een stille link naar de rest; Vanavond op de NPO één tip, de andere ingeklapt onder 'Ook vanavond'. Sportnieuws zonder plaatjes: drie genummerde koppen in de koppenletter. In Instellingen → Sport zet je Sportnieuws aan of uit (gaat mee in de backup).
- **Minder uitleg:** Deze week en Sport hebben alleen nog een korte bronregel. Toelichtingen in Instellingen zie je alleen tijdens de welkomststappen, zodat nieuwe gebruikers ze wel krijgen.
- **Online zetten:** motorsport alleen 's nachts; een lopende run wordt niet meer afgebroken door de uurlijkse nieuwsrun.

## Nieuw voor jou met posters (november 2026, overgenomen uit de eigen app)

Op Vandaag drie tips per dag (om en om film en serie) als drie posters naast elkaar, met een label Film of Serie en titel, genre en jaar eronder. Altijd drie: zet je er een op je lijst, dan komt er een andere voor in de plaats; zijn er in je genres te weinig nieuwe titels, dan zoekt de app breder, en anders mag een eerdere tip terugkomen. De tips van de dag staan apart in de opslag van de browser, niet in de backup.

## Gestopt met kijken (november 2026, overgenomen uit de eigen app)

Op de titelpagina een derde status naast Wil ik zien en Gezien: × Gestopt, met de datum van vandaag ('Gestopt op'); sterren geven mag. In Mijn lijst staat een gestopte titel bij Gezien, met het label × Gestopt. Een gestopte serie staat niet meer bij Verder kijken, krijgt geen nieuwe afleveringen en staat niet in Deze week. Bij Nieuw voor jou wegen de genres van gestopte titels minder (tenzij je hem toch 4 of 5 sterren gaf). Aan bestaande lijsten verandert niets; er komt alleen een status bij. Oude backups blijven werken en Gestopt blijft bij terugzetten behouden.

## Geen titels in Chinese of Koreaanse tekens (november 2026, overgenomen uit de eigen app)

Heeft TMDB geen Nederlandse titel, dan geeft hij de originele, bij Aziatische producties dus in een ander schrift (vaak ook met zo'n poster). Bij Nieuw voor jou, de kijktips en Ontdekken haalt de app dan de Engelse titel en poster op; is er ook geen Engelse, dan valt de titel weg en komt er een andere voor in de plaats.

## Meer sporten en een geordend sportmenu (november 2026, overgenomen uit de eigen app)

- **Fietsen** (was Wielrennen) met Weg · Veld · MTB: de wegkoersen, de twaalf wereldbekerrondes veldrijden 2026-2027 (HBO Max, NOS onder voorbehoud) en de UCI MTB World Series 2027 (HBO Max onder voorbehoud).
- **Schaatsen**: zes wereldbekers langebaan, EK Heerenveen en WK Beijing (NOS).
- **Tennis**: ATP Finals Turijn (Ziggo Sport) en de vier grandslams van 2027 (HBO Max).
- **Darten**: Grand Slam of Darts, Players Championship Finals, WK en de belangrijkste avonden van de Premier League (Viaplay).
- **Vechtsport**: de eerstvolgende UFC-avond (TheSportsDB, gratis sleutel, één keer per dag; HBO Max) en GLORY (KIJK).
- Kalenders met de hand bijgewerkt per seizoen (`src/wielrennen.js`, `src/schaatsen.js`, `src/sporten.js`), zonder starttijden. Ze staan ook op Vandaag en in Deze week.
- Sport heeft nu tot zeven tabbladen in een rij om opzij te vegen; sporten die je niet volgt, verdwijnen.
- Instellingen → Sport is ingedeeld met kopjes: algemeen, Voetbal (clubs, competities, landen en toernooien), Motorsport (raceklassen) en Andere sporten (standaard alles aan). De keuzes gaan mee in de backup.

## Posters echt bewaard (november 2026, overgenomen uit de eigen app)

Posters worden 'open' opgehaald (TMDB staat dat toe) en met hun echte grootte bewaard in `posters-app-v2` (tot 1500 stuks; bij vol gaan de oudste eruit). Eerder leek de opslag na enkele tientallen posters vol, omdat browsers een 'gesloten' plaatje voor vele megabytes rekenen, en laadden de posters steeds opnieuw. De oude opslag (`posters-app-v1`) wordt opgeruimd; de opslag van de andere app wordt niet aangeraakt.

## Rustiger Vandaag zonder sport, en Nieuw op NPO Plus (november 2026, overgenomen uit de eigen app)

- Is er vandaag niets bij jouw sportkeuzes, dan staat er geen melding meer: het blok Sport vandaag verdwijnt en Vanavond op de NPO schuift naar die plek.
- Onder Vanavond op de NPO een rij van drie posters 'Nieuw op NPO Plus': films en series van het afgelopen halfjaar die bij NPO Plus of NPO Start te zien zijn (JustWatch via TMDB), één keer per dag opgehaald. Wat al op je lijst staat valt weg; nieuws, praatprogramma's, soaps en kinderseries tellen niet mee. TMDB kent vooral drama, films en documentaireseries; 'nieuw' is benaderd met de verschijningsdatum.

## Vrouwenvoetbal (november 2026, alleen in deze app)

- **Vrouwen Eredivisie** bij Hele competities: het programma komt elke nacht van het scorebord van ESPN (per dag opgehaald door `scripts/voetbal.mjs`, competitiecode `VED`); alle duels bij ESPN. Live standen ook via ESPN (`ned.w.1`). Clubs kies je hier niet los: je volgt de hele competitie.
- **Oranje Leeuwinnen** bij Landen en toernooien (`NLV`, TheSportsDB 'Netherlands Women'): de eerstvolgende interland, met Nederlandse landnamen, op een oranje kaart, bij de NOS (kwalificatie, EK en WK). TheSportsDB zet de interlands soms pas laat in zijn schema.

## Laatste F1-uitslag (november 2026, overgenomen uit de eigen app)

Onderaan het tabblad Motorsport een kaart 'Formule 1 · Laatste uitslag': plaats en sessie (race, sprint of kwalificatie, de nieuwste die er is) en de top drie naast elkaar met groot nummer, rondje in de teamkleur, vlaggetje, naam en tijd; de rest van de top tien in te klappen. Bron: Jolpica (gratis; een uitslag verschijnt daar soms pas een paar uur na de sessie). Foto's alleen als vrije foto van Wikipedia/Wikimedia Commons, met maker en licentie in de bronregel; anders de afkorting van de coureur. In Instellingen → Sport → Motorsport zet je 'Uitslagen Formule 1' aan of uit (standaard aan; gaat mee in de backup). De uitleg bij de Formule 1 (live-zender, meer raceklassen kiezen) blijft in deze app staan, voor nieuwe gebruikers.

## Balk onderin (december 2026)

Volgorde van de balk onderin (december 2026): Vandaag · Mijn lijst · Sport · Deze week (Deze week helemaal rechts, op verzoek van de eigenaar).

## Sportnieuws zonder nummers (december 2026, overgenomen uit de eigen app)

De nummers 01–03 bij het sportnieuws zijn weg; het rood komt subtiel terug in een dun rood streepje links van elke kop en in de bron 'NOS'.

## Bijgewerkt naar de eigen app (december 2026, op verzoek van de eigenaar)

De gedeelde app is in één keer gelijkgetrokken met de eigen app van de eigenaar. Daarbij bleef staan wat alleen hier hoort: de eigen opslag (database `kijkwijzer-app`, voorvoegsel `app:`), de gedeelde TMDB-sleutel met de keuze voor een eigen sleutel, de uitleg 'Zet op je beginscherm', de Vrouwen Eredivisie en de Oranje Leeuwinnen, en in Deze week de tv-tips (zonder sport) en het blok Daarna. Niet overgenomen: 'Alle kijkdata wissen' (een eenmalige knop van de eigenaar) en de aan/uit-knop voor de F1-uitslag (die staat nu altijd onderaan Motorsport, als je de Formule 1 volgt).

Nieuw voor gebruikers:
- **Naam en look:** nieuwe letters en een wit startscherm met animatie (KIJKWIJZER. met *Van aftrap tot aftiteling*). Een paar uur Spotlight geheten; op verzoek van de eigenaar heet deze app weer **Kijkwijzer**, met het eigen icoon (de K). De naam Spotlight blijft een proef in de eigen app.
- **Vandaag:** zelf in te richten (blokken verslepen en aan/uit); bovenaan de belangrijkste sport van vandaag als grote kaart; De stand (top drie per competitie en F1, wisselt elke keer van competitie); link naar het NOS-liveblog.
- **Sport:** voetbal als tegels zoals Sofascore, standen (football-data, elk uur via `scripts/standen.mjs` → `standen.json`, op minuut 17 zodat het niet botst met de eigen app), KNVB Beker als hele competitie met bekerpagina, vrije foto's van stadions en circuits (`scripts/fotos.mjs` → `fotos.json`, 's nachts), en sporters volgen: F1-coureurs, renners en vechters.
- **Mijn lijst:** sorteren per tabblad, Zoek op maat, en 'Gezien op' vult de app niet meer zelf in.
- **Instellingen:** in blokken, keuzes met tegels en logo's, soort app (Alles, Films & series of Sport), een profielpagina met foto, en 'Wat is nieuw'.

Opslag: alleen nieuwe voorkeuren erbij (met `app:` ervoor); de lijst zelf is niet veranderd. Oude backups blijven werken; nieuwe backups nemen ook profielfoto, gevolgde sporters en de indeling van Vandaag mee.

## Startscherm loopt over in de app (december 2026, overgenomen uit de eigen app)

Als de ogen hebben geknipperd (zie Logo met ogen) vliegt de naam KIJKWIJZER van het midden naar zijn plek bovenin Vandaag en krimpt daar tot de echte kop; streep en ondertitel vallen weg en de witte achtergrond wordt doorzichtig. Op een andere pagina of met 'minder beweging' alleen vervagen; zonder JavaScript vervaagt het na zes en een halve seconde vanzelf.

## Logo met ogen (december 2026, overgenomen uit de eigen app)

De ij van KIJK in KIJKWIJZER is kleiner, met twee rode ogen als puntjes (gefocuste blik). Op het startscherm rollen de ogen als rode ballen over de letters binnen; de ij is dan nog even groot als de andere letters en krimpt zodra de ogen erop vallen. Ze fronsen en knipperen twee keer; daarna (plus een korte pauze) vliegt de naam naar de kop, met vijf seconden als uiterste. Ook in de kop van Vandaag en Over de app (`.ijk` in `src/style.css`). Het icoon is KijK met de rode ogen; de naam blijft Kijkwijzer. Een icoon op het beginscherm verandert pas als je de app opnieuw op het beginscherm zet.

- **Sportverhalen: nieuws lezen in de app (december 2026).** Op Vandaag bij Sportnieuws twee kopjes: **Lees in de app** (het belangrijkste sportnieuws in eigen woorden, met bronnen, te lezen in de app) en **Koppen van de NOS** (opent op nos.nl). De verhalen komen uit de andere Kijkwijzer (`/kijkwijzer/verhalen.json`), twee keer per dag geschreven door een geplande taak van de eigenaar; ze zijn algemeen. De app zet verhalen over je eigen clubs, landen, coureurs en sporters bovenaan, daarna over je sporten (`src/verhalen.js`). 'Alle verhalen' toont Voor jou en Ander sportnieuws; elk verhaal heeft de bronnen met links onderaan.

## Werklijst

(Nog leeg. Wensen van de eigenaar of van gebruikers komen hier.)
- **Tweede Divisie en GVVV** (5 dec 2026, uit de eigen app): de Tweede Divisie staat in het voetbalschema (TheSportsDB, competitie 5098, 's nachts via `scripts/voetbal.mjs`, de komende vier speelrondes). De clubs zijn te kiezen bij Je clubs (id `tsdb-…`), zoals GVVV uit Veenendaal; de hele competitie kan ook aan. Geen live stand en geen competitiestand; meestal niet op tv.
- **Vechtsport in onderdelen** (5 dec 2026, uit de eigen app): Kickboksen (GLORY, nu ook GLORY Rivals 7 en GLORY 111 in 2027), MMA (UFC) en Boksen (nieuw: de eerstvolgende grote bokspartij van TheSportsDB, competitie 4445; zender verschilt per avond). In Instellingen → Andere sporten per onderdeel een tegel (`vechtDelen`, standaard alle drie; niets gekozen = vechtsport uit). In Sport bovenaan Alles · Kickboksen · MMA · Boksen (`vechtDeel`). Beide gaan mee in de backup; bestaande instellingen blijven gelden.
- **Verbeteringen van 5 december uit de eigen app** (5 dec 2026): Formule 1 met racegevoel (auto van het team in beeld, finishvlag, strijd om het WK); F1-logo als fotootje van de Red Bull; getekende shirts bij het kiezen van landen; Live bij races die nu bezig zijn en Afgelopen met uitslag (of weglaten: Instellingen, `afgelopenSport`, gaat mee in de backup); tik op een afgelopen kwalificatie, sprint of race voor de uitslag van die sessie (`#/f1uitslag/…`); wedstrijdkaart met de tekst onder de emblemen; de stand met een uitslag van vandaag vooraan, als donkere kaart met de top drie; Sportnieuws op Vandaag alleen met verhalen om in de app te lezen, met foto (speler boven club of stad) en Lees ›, terug op dezelfde plek; knipperende ogen in het logo; grotere beeldjes; sporters zonder nieuws niet meer bovenaan. De NOS-koppen op Vandaag zijn weg (het liveblog-knopje blijft). Wat is nieuw: scherm Sportnieuws herschreven en scherm Sport toegevoegd.
- **Uit de eigen app (6 dec 2026):** bij voetbal de knoppen Live (alleen wedstrijden die nu bezig zijn) en Daarna (na volgende week); in Instellingen een eigen kopje per sport (Fietsen, Schaatsen, Tennis, Darten, Vechtsport), met ook tennissers, darters en schaatsers om te volgen (bovenaan die sport in Sport); de profielpagina met foto en potloodje, cijfers, favorieten en jouw sport; de balk onderin verdwijnt tijdens typen en zet zichzelf terug als de iPhone hem halverwege het scherm zet; en de grote foto bij Sportnieuws toont geen half hoofd meer (staande foto's helemaal, met dezelfde foto vervaagd erachter). Niet overgenomen: foto's van TheSportsDB (niet vrij van rechten) en de pagina Wat is nieuw met alle maanden. Geen wijziging aan opgeslagen gegevens.
- **Sportfoto zonder vage randen** (6 dec 2026): een staande foto van een persoon bij Sportnieuws vult nu het hele vak. Het vak wordt wat hoger (4:3) en de foto wordt op hoofd en schouders gesneden, in plaats van smal in het midden met dezelfde foto vervaagd ernaast.
- **Sportnieuws op Vandaag kleiner** (6 dec 2026, uit de eigen app): het eerste bericht staat niet meer groot met een brede foto, maar net als de andere twee als regel met een fotootje links.
- **Onderhoud sportgegevens** (8 dec 2026): kalenders nagekeken en in orde (wielrennen 2027, wereldbeker veldrijden en MTB, ISU-schaatskalender, Australian Open 11–31 jan 2027, Premier League darts 2027, GLORY). Zenders bevestigd en niet meer onder voorbehoud: Premier League en Bundesliga bij Viaplay en Europa en Conference League bij Ziggo Sport (Ziggo), KNVB Beker bij ESPN (handboek KNVB 2026/27), MotoGP bij Ziggo Sport tot en met 2029 (motogp.com). Viaplay Nederland is overgenomen door Videoland; de F1 gaat in 2027 naar Videoland (nog niet omgezet, keuze van de eigenaar). Controlemaand voetbal en F1: december 2026.
- **Live stand Tweede Divisie** (12 december 2026, uit de eigen app): ESPN heeft de Tweede Divisie sinds dit seizoen niet meer; de live stand komt nu van het gratis live-overzicht van TheSportsDB (sleutel '123'), met de eindstand los opgehaald als een wedstrijd daar al uit is. Loopt soms een paar minuten achter.
- **Meer crossen bij veldrijden** (12 december 2026, uit de eigen app): naast de wereldbeker ook de Superprestige, de X²O Trofee, de HG Cross (voorheen Exact Cross), het NK (Gemert) en het WK (Oostende), op Vandaag, in Deze week en op het tabblad Fietsen. Met de hand bijgewerkt uit de kalenders van Velozine, Wielerkrant en Wikipedia; zender bij de klassementscrossen HBO Max met vraagteken, NK en WK bij de NOS.
- **Leeftijd, waardering, genres en Meer zoals dit** (19 december 2026, uit de eigen app): op de titelpagina de Kijkwijzer-leeftijd (van TMDB), de waardering van TMDB-gebruikers en de genres (tik voor alles uit dat genre in Mijn lijst; ook te vinden via het zoekveld), en onderaan tot twaalf films of series die erop lijken. Nieuwe velden `leeftijd` en `waardering` bij de titel (gaan mee in de backup; oude backups en bestaande lijsten blijven werken). Wat is nieuw: ronde 2026-12-2, één keer getoond. Het bedankje voor de gebruiker die de tips gaf is op 21 december 2026 weer weggehaald, ook uit de git-geschiedenis (op verzoek van de eigenaar).
- **Echt alleen bij jouw diensten** (19 december 2026, uit de eigen app): bij Zoek op maat ('Alleen bij mijn diensten') en Ontdekken ('Bij mijn diensten') kijkt de app per titel na of hij met een van jouw abonnementen (of gratis bij jouw dienst) te zien is, met de dienst onder de poster; het filter van TMDB alleen liet ook huurtitels door. Bij Zoek op maat kom je na het bekijken van een titel terug op dezelfde plek.
- **Films & series** (19 december 2026, uit de eigen app): de knop onderin heet Films & series (was Mijn lijst); bovenaan dat scherm de kop Films & series, en onder Ontdek iets nieuws een kopje Mijn lijst met het aantal titels (verdwijnt tijdens het zoeken). Bij Zoek op maat en Ontdekken staat de dienst als los labeltje onder de poster.
- **Geen tips in Aziatische talen** (19 december 2026, uit de eigen app, keuze van de eigenaar): titels met Japans, Chinees, Kantonees of Koreaans als originele taal (ook anime) staan niet meer in Ontdekken, Zoek op maat, Meer zoals dit en de tips op Vandaag. Zelf zoeken op titel en de pagina van een acteur tonen ze wel. Geen wijziging aan de opslag van titels.
- **Eurosport bij veldrijden** (19 december 2026): de wereldbeker is in Nederland live op Eurosport 1 en HBO Max (Velozine, bijgewerkt 18 december), de NOS soms; de HG Cross live bij Eurosport en HBO Max; Superprestige en X²O Trofee 'regelmatig' of 'soms' bij Eurosport (onder voorbehoud); NK en WK bij de NOS, Eurosport onder voorbehoud. Eurosport is nu ook te kiezen bij Sportzenders in Instellingen (geen gidslink: de site weigert automatisch controleren).
- **Oorlog als sfeer in Zoek op maat** (19 dec 2026): naast Geschiedenis een eigen keuze Oorlog (films: TMDB-genre Oorlog; series: Oorlog & politiek). Geschiedenis zoekt bij films voortaan alleen op Historisch. In de omschrijving herkent de app oorlog, wereldoorlog, WO2 en verzet. In Mijn lijst bestond de categorie Oorlog al (zichtbaar zodra er een oorlogsfilm op je lijst staat).
- **Wielernieuws in Sport → Fietsen** (19 dec 2026): bovenaan Fietsen staat in plaats van 'Jouw renners' een blok Wielernieuws, in dezelfde opmaak als Sportnieuws op Vandaag: vier verhalen over wielrennen en veldrijden uit `verhalen.json` (die over jouw renners eerst), met een link naar alle verhalen. Daaronder, als die er zijn, de koppen van NOS en Wielerflits over jouw renners.
- **Zender op Vandaag en kortere Fietsen-pagina** (19 dec 2026): op Vandaag (en elke regel met één zender) kiest de app eerst een zekere zender die jij hebt, dan een andere zekere zender, en pas daarna een onzekere; zo staat bij de wereldbeker veldrijden Eurosport 1 in plaats van 'NOS?'. Fietsen is korter: Wielernieuws toont twee verhalen en hooguit twee koppen over jouw renners; elke kalender (ook schaatsen, tennis, darten) toont na de grote kaart de volgende zes, de rest achter 'Hele kalender (nog n) ›'.
- **Laatste koppen op Vandaag** (19 dec 2026, uit de eigen app): onder de verhalen van Sportnieuws drie verse NOS-koppen (hooguit acht uur oud) uit `nieuws.json`, dat GitHub elk uur ververst: twee over wat je volgt (clubs, competities, F1, wielrennen) en het nieuwste algemene sportnieuws, de nieuwste bovenaan. Letterlijk, met bron, tijd en link naar het bericht (NOS-voorwaarden artikel 7).
- **Begintijden wereldbeker veldrijden** (19 dec 2026): elke ronde heeft nu een begintijd, voor alle rondes gelijk: start vrouwen 13:40, mannen 15:10 (Nederlandse tijd; bronnen In de Leiderstrui, Kopstart, Veldritkrant). Op Vandaag en in Deze week staat 13:40 in plaats van 'Hele dag', bij Sport → Fietsen de regel 'Start vrouwen 13:40 · mannen 15:10'. Een koers met begintijd telt op Vandaag drie uur lang als 'nog bezig' (vrouwen en daarna mannen). Kalenders kunnen voortaan een `tijd` per koers hebben (alleen op de eerste dag).
- **Openingsanimatie één keer per dag** (20 dec 2026, uit de eigen app): de animatie bij het openen komt alleen de eerste keer dat je de app op een dag opent; daarna opent hij meteen. Bijgehouden in `app:openingGezien` (de datum), in `public/thema.js`.
