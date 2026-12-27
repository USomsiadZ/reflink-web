# reflink. — SPEC

§G

G1|publiczny katalog prawdziwych zniżek studenckich + reflinków właściciela strony, które dają właścicielowi prowizję, premię, punkty albo inną opisaną korzyść

§C

C1|zakładka `Zniżki studenckie` pokazuje zweryfikowane oficjalne oferty; nie wymaga reflinka właściciela
C2|zakładka `Reflinki` służy monetyzacji albo innej mierzalnej korzyści właściciela strony
C3|oficjalna strona programu partnerskiego != reflink właściciela
C4|brak prawdziwego reflinka właściciela => oferta widoczna jako niedostępna
C5|oferta niedostępna => cały wiersz szary + etykieta `Niedostępne` + zero interakcji
C6|oferta niedostępna nie jest przyciskiem, linkiem ani elementem osiągalnym klawiaturą; nie rozwija szczegółów i nie otwiera oficjalnej strony programu
C7|nie wolno zgadywać URL, kodu, korzyści, prowizji, terminu ani warunków
C8|aktywny reflink zawsze ma jawne oznaczenie `Materiał reklamowy` i opis korzyści właściciela
C9|frontend używa tylko publicznego klucza Supabase; `service_role` nigdy nie trafia do przeglądarki
C10|brak Supabase albo błąd sieci => lokalny fallback zachowuje te same zasady dostępności
C11|styl `Reflink Quiet Editorial` zostaje: warm paper, serif hero, cobalt active, green free, fine separators
C12|Vercel build i istniejący Sites build zostają rozdzielone
C13|katalog publikuje wyłącznie oferty, z których może realnie skorzystać użytkownik z Polski; program globalny jest dozwolony tylko gdy obejmuje Polskę
C14|lokalną aplikację można otworzyć na telefonie w tej samej sieci LAN bez instalowania środowiska Node.js na telefonie
C15|benefity należące do GitHub Student Developer Pack nie zajmują osobnych wierszy głównego katalogu; są widoczne po rozwinięciu `GitHub Student Pack`
C16|publiczne repozytorium ma GitHub Pages włączone z `build_type = workflow` i wymuszonym HTTPS przed wykonaniem kroku `actions/configure-pages`
C17|oferta widoczna w polskiej wersji uznanego programu weryfikacji studenckiej może zostać opublikowana jako `conditional`, jeżeli najpewniej działa w Polsce, ale nie ma jeszcze bezpośredniego potwierdzenia firmy
C18|katalog skupia się na produktach cyfrowych, usługach online, zakupach produktów marek oraz podróżach ogólnopolskich lub międzynarodowych; nie publikuje lokalnych biletów do kin, muzeów, teatrów ani miejskiego transportu

§I

I.ui|`src/App.jsx` + `src/styles.css`; dwa taby, filtry, lista ofert, accordion tylko dla ofert interaktywnych, benefity GitHub Pack jako zagnieżdżona lista
I.local|`src/data/offers.js`; lokalny katalog + źródło seed
I.repo|`src/lib/offersRepository.js`; Supabase read + lokalny fallback
I.db|`public.offers`; RLS public read tylko opublikowanych i niewygasłych rekordów
I.seed|`supabase/seed.sql`; generowany przez `npm run supabase:seed`
I.vercel|`vercel.json` + `npm run build:vercel` + `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY`
I.mobile|`npm run dev:mobile` + `scripts/dev-mobile.mjs`; serwer Vite na `0.0.0.0`, czytelny adres IPv4 LAN i port `5173`

§R

R1|2026-08-22|oficjalne źródła potwierdzają bieżące programy Figma Education, Ableton EDU 50%, Samsung Education Polska 10% i Perplexity Education Pro; wcześniejsze lokalne wykluczenie tych ofert jest nieaktualne
R2|2026-08-22|Google One oficjalnie udostępnia polskim studentom 12 miesięcy Google AI Plus za 0 zł oraz płatne warianty Google AI Pro po SheerID
R3|2026-08-22|GitHub Student Developer Pack pozostaje źródłem wielu osobnych, aktualnych benefitów; każdy benefit ma osobny rekord tylko gdy karta GitHub podaje konkretną korzyść
R4|2026-08-22|AWS Educate, Tableau Public i VS Code Coding Packs są dostępne szerzej niż dla studentów; nie są zniżką studencką
R5|2026-08-22|wpis agregatora ISIC, Student Beans albo UNiDAYS nie wystarcza do osobnej karty marki bez oficjalnego potwierdzenia firmy
R6|2026-08-22|oficjalne programy dostępne polskiemu studentowi obejmują też Obsidian, Codecademy, HTB Academy, TryHackMe, LetsDefend, Onshape, Maxon, Lenovo, TIDAL i LOT Flyla; lokalny transport został później wyłączony przez C18
R7|2026-08-22|dodatkowe oficjalne źródła potwierdziły dla Polski Nike 10%, Xiaomi do 15%, PUMA Student, iSpot 6%, Cortland 6%, BookBeat Basic 9,99 zł, Storytel Student oraz FlixBus 78% dla kwalifikujących się studentów z niepełnosprawnością
R8|2026-08-22|MediaMarkt ma kolejną edycję oferty dla uczniów i studentów od 24.08.2026, a kampania Komputronik + Uniperks opisana w znalezionym materiale kończyła się w marcu 2026; żadnej z nich nie opublikowano jako aktywnej 22.08.2026
R9|2026-08-22|oficjalne polskie strony HUAWEI, OnePlus, CORSAIR, Acer, ASUS i HP potwierdzają aktualne programy studenckie albo edukacyjne dostępne dla użytkownika z Polski
R10|2026-08-22|polski katalog Student Beans publikuje aktualne strony FlixBus, Douglas, Huel, Vans, Mondly, Regatta, adidas, Logitech i Squarespace; są mocnymi kandydatami dla Polski, lecz bez bezpośredniego źródła firmy pozostają `conditional`
R11|2026-12-27|ponowna weryfikacja katalogu; zmiany, usunięcia i pozycje niepotwierdzone opisuje `docs/research-offers-2026-12-27.md`

§V

V1|każda oferta studencka ma oficjalne HTTPS źródło + `last_verified_at`; aktywność nie zależy od reflinka właściciela
V2|reflink jest aktywny tylko gdy `affiliate = true` + `destination_type = personalized_referral` + `status = active` + `destination_url` zawiera prawdziwy unikalny URL/kod właściciela + `owner_benefit_text` opisuje korzyść właściciela + oferta nie wygasła
V3|reflink niespełniający dowolnego warunku V2 renderuje jeden nieinteraktywny wiersz: grayscale + niższy kontrast + `Niedostępne`; brak `<a>`, `<button>`, `tabIndex`, handlera kliknięcia i rozwijanych szczegółów
V4|oficjalny `program_page` albo `account_check` może istnieć w danych administracyjnych, ale nigdy nie aktywuje oferty w publicznej zakładce `Reflinki`
V5|aktywny reflink otwiera wyłącznie URL właściciela i ma `rel="noopener noreferrer sponsored"`
V6|aktywny reflink pokazuje przed kliknięciem `Materiał reklamowy` + `owner_benefit_text`; korzyść użytkownika jest opisana osobno i może być pusta
V7|status wizualny wynika z walidowanych danych, nie z samego `affiliate = true`, nazwy programu ani obecności dowolnego URL
V8|Supabase RLS automatycznie ukrywa rekord po `valid_until`; lokalny fallback robi to samo
V9|zmiana `Niedostępne -> Aktywna` wymaga aktualizacji `destination_url`, `destination_type`, `status`, `owner_benefit_text`, `last_verified_at` i — gdy istnieje — `valid_until`
V10|test katalogu odrzuca lokalny/publiczny reflink oznaczony jako aktywny bez wszystkich danych z V2
V11|test UI potwierdza: niedostępny reflink ma grayscale, tekst `Niedostępne`, zero elementów interaktywnych i nie reaguje na klik/Enter/Space
V12|test UI potwierdza: aktywny reflink jest klikalny, prowadzi do dokładnego URL właściciela i ma disclosure + `sponsored`
V13|test UI renderuje komponent przez jednorazowy build SSR bez uruchamiania serwera deweloperskiego, portu HTTP ani WebSocket
V14|rekord studencki jest publikowany tylko po potwierdzeniu korzyści i kwalifikacji w oficjalnym źródle firmy, programu albo urzędu
V15|ogólnodostępny darmowy produkt nie jest publikowany jako zniżka studencka; dodatkowy benefit studencki musi być opisany osobno
V16|wpis agregatora nie wystarcza do potwierdzonej karty marki; może uzasadniać wyłącznie kartę `conditional` zgodną z V25
V17|duplikat tego samego programu lub benefit zawarty już w nadrzędnym rekordzie nie tworzy nowej karty bez odrębnej korzyści dla użytkownika
V18|brak publicznej ceny => `cena po weryfikacji`; korzyść zależna od produktu => `zniżka zależna od produktu`; nie wolno zgadywać wartości
V19|oferta `active` ma oficjalne potwierdzenie dostępności dla osoby mieszkającej albo studiującej w Polsce; brak Polski na liście krajów, blokada polskiego konta/adresu/płatności albo niejasna dostępność => rekord nie jest publikowany jako `active`
V20|`npm run dev:mobile` uruchamia Vite na `0.0.0.0:5173` i przed startem wypisuje co najmniej jeden adres `http://<IPv4-LAN>:5173`, gdy komputer ma aktywny interfejs IPv4 LAN
V21|mobilny dokument ma viewport `width=device-width, initial-scale=1`, układ nie wymusza poziomego przewijania od 320 px, a podstawowe elementy interaktywne mają wysokość co najmniej 44 px
V22|kliknięcie otwartej interaktywnej oferty ustawia jej akordeon jako zamknięty i stan `null` nie jest automatycznie zastępowany pierwszą widoczną ofertą
V23|`github-student-pack` jest jedynym głównym wierszem dla rekordów `github-*`; po rozwinięciu pokazuje wszystkie 39 aktualnych benefitów, a wyszukiwanie i filtry trafiające w benefit zachowują widoczność rodzica
V24|workflow GitHub Pages wykonuje `npm run build` przed `npm test`, ponieważ `test:sites` sprawdza wygenerowane pliki `dist/client`, `dist/server` i `dist/.openai`
V25|warunkowa oferta studencka ma `status = conditional`, `verification_result = conditional`, polską stronę programu weryfikacyjnego, widoczne oznaczenie `Do weryfikacji`, komunikat o ponownym sprawdzeniu warunków oraz CTA `Sprawdź dostępność`; UI nie nazywa jej źródła oficjalnym źródłem marki
V26|test katalogu odrzuca oferty wymagające fizycznej wizyty w lokalnym kinie, muzeum, teatrze albo korzystania z lokalnej komunikacji miejskiej; ogólnopolska kolej i krajowe lub międzynarodowe przejazdy pozostają dozwolone
V27|rekord, którego nie udało się ponownie potwierdzić, zachowuje datę ostatniej rzeczywistej weryfikacji; nagłówek pokazuje datę aktualizacji katalogu

§T

id|status|task|cites
T1|x|dodać `owner_benefit_text` do modelu lokalnego, migracji Supabase, seed generatora i mappera|V2,V6,V9,I.local,I.db,I.seed,I.repo
T2|x|dodać jedną funkcję walidacji `isOwnerReferralAvailable`; UI i testy używają tylko jej wyniku|V2,V7,V8,I.ui,I.repo
T3|x|zmienić wszystkie niepodpięte reflinki na szary nieinteraktywny wiersz `Niedostępne`; usunąć CTA do stron programów|V3,V4,V11,I.ui
T4|x|renderować accordion + CTA tylko dla aktywnego reflinka właściciela; pokazać korzyść właściciela i disclosure|V5,V6,V12,I.ui
T5|x|rozszerzyć RLS/seed/dokumentację o aktywację i dezaktywację reflinka właściciela|V8,V9,I.db,I.seed
T6|x|dodać testy danych i browser flow dla niedostępnego oraz aktywnego reflinka|V10,V11,V12,I.ui,I.local
T7|x|uruchomić `npm test`, `npm run build`, `npm run build:vercel` + desktop/mobile browser QA|C11,C12,I.vercel
T8|x|zaindeksować istniejący katalog studencki i zweryfikować kandydatów w oficjalnych źródłach na 2026-08-22|R1,R2,R3,R4,R5,R6,V14,V16
T9|x|zaktualizować istniejące rekordy, dodać unikalne oferty i wykluczyć ogólnodostępne, zduplikowane albo niepotwierdzone pozycje|V14,V15,V16,V17,V18,I.local
T10|x|zregenerować seed Supabase i zaktualizować dokumentację researchu|I.seed,R1,R2,R3,R4,R5,R6
T11|x|rozszerzyć testy o kontrakt jakości katalogu studenckiego i odrzucanie cofniętych pozycji|V14,V15,V16,V17,V18,I.local
T12|x|uruchomić seed, testy, oba buildy i browser QA desktop plus 390x844|C11,C12,I.vercel
T13|.|sprawdzić wszystkie opublikowane oferty pod kątem faktycznej dostępności z Polski; usunąć lub oznaczyć jako nieaktywne rekordy bez oficjalnego potwierdzenia|C13,V19,I.local,I.db,I.seed
T14|x|dodać uruchamianie przez LAN z telefonu, instrukcję, test kontraktu i browser QA 390x844|C14,V20,V21,V22,I.mobile,I.ui
T15|x|zgrupować benefity `github-*` wewnątrz rozwijanego `GitHub Student Pack`, zachować filtry, licznik i responsywność|C15,V23,I.ui,I.local
T16|x|dodać wyłącznie nowe oferty studenckie potwierdzone na oficjalnych polskich stronach Nike, Xiaomi, PUMA, iSpot, Cortland, BookBeat, Storytel i FlixBus oraz usunąć nieaktualne wykluczenie Nike|C13,V14,V16,V18,V19,I.local,I.seed
T17|x|dodać publiczne repozytorium i workflow GitHub Pages zachowujący wymagany build kompatybilności Sites przed pełnym zestawem testów|C12,V24,I.ui
T18|x|rozszerzyć katalog o potwierdzone polskie programy HUAWEI, OnePlus, CORSAIR, Acer, ASUS i HP oraz dziewięć jawnie warunkowych ofert z polskiego Student Beans|C13,C17,R9,R10,V16,V19,V25,I.local,I.ui,I.seed
T19|x|wycofać Transport GZM, komunikację Krakowa i Poznania, MSN, Teatr Wielki, Cinema City i Stację Muzeum oraz zablokować powrót lokalnych biletów|C18,V26,I.local,I.seed
T20|x|zaktualizować katalog na 2026-12-27: zmienione warunki, nowe oferty, usunięcie wygasłych, seed i testy|V14,V19,V27,R11,I.local,I.seed

§B

id|date|cause|fix
B1|2026-08-22|harness UI użył serwera Vite i mimo zaliczonych asercji próbował otworzyć niedozwolony port WebSocket|V13
B2|2026-08-22|sandbox zablokował nasłuch Vite `listen EPERM` na 127.0.0.1:5173|uruchomić wyłącznie zatwierdzony lokalny serwer poza sandboxem do ręcznego browser QA; test UI nadal bez portu zgodnie z V13
B3|2026-08-22|efekt synchronizujący filtr uznał ręczny stan `openOfferId = null` za brakującą ofertę i natychmiast ponownie otwierał pierwszy wiersz|V22
B4|2026-08-22|workflow GitHub Pages uruchomił `test:sites` w czystym runnerze przed wygenerowaniem `dist/client`, więc CI zakończyło się błędem `ENOENT`|V24
B5|2026-08-22|nowe publiczne repozytorium nie miało jeszcze utworzonego zasobu Pages, więc `actions/configure-pages` zwróciło `Not Found` mimo poprawnego buildu i testów|C16
B6|2026-12-27|tło strony używało ścieżki `/assets/…` od katalogu głównego domeny, więc pod `/reflink-web/` na GitHub Pages obraz się nie wczytywał i Safari pokazywało znak zapytania|ścieżka z `import.meta.env.BASE_URL` + test katalogu
