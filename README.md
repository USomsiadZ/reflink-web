# reflink.

Minimalistyczny katalog zweryfikowanych zniżek studenckich i programów poleceń. Aplikacja działa lokalnie bez backendu, a po ustawieniu dwóch publicznych zmiennych automatycznie pobiera opublikowane oferty z Supabase Cloud.

Publiczna wersja: [https://usomsiadz.github.io/reflink-web/](https://usomsiadz.github.io/reflink-web/)

## Lokalnie

Wymagany jest Node.js 20 lub nowszy.

```bash
npm install
npm run dev
```

Bez pliku `.env.local` aplikacja używa `src/data/offers.js`. To celowy tryb local-first, a nie błąd konfiguracji.

## Uruchomienie na telefonie

Komputer i telefon muszą być połączone z tą samą siecią Wi-Fi. Na komputerze uruchom:

```bash
npm run dev:mobile
```

Skrypt wypisze gotowy adres, na przykład `http://192.168.1.44:5173`. Otwórz go w Safari albo Chrome na telefonie. Node.js i zależności pozostają wyłącznie na komputerze; telefon działa jak zwykła przeglądarka. Bez konfiguracji Supabase aplikacja użyje lokalnego katalogu.

Jeżeli adres nie otwiera się, sprawdź, czy oba urządzenia są w tej samej sieci bez izolacji klientów oraz czy zapora macOS/Windows pozwala Node.js przyjmować połączenia. Nie udostępniaj tego portu bezpośrednio do publicznego Internetu.

## Supabase Cloud

1. Utwórz projekt na [Supabase](https://supabase.com/dashboard).
2. W SQL Editor uruchom kolejno:
   - `supabase/migrations/202608220001_create_offers.sql`
   - `supabase/seed.sql`
3. Skopiuj Project URL i publiczny Publishable key z ustawień API.
4. Utwórz `.env.local` na podstawie `.env.example`:

```dotenv
VITE_SUPABASE_URL=https://twoj-projekt.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Nie dodawaj do frontendu `service_role` ani żadnego sekretnego klucza. Tabela ma włączone RLS: anonimowy użytkownik może wyłącznie czytać opublikowane i niewygasłe rekordy.

Po zmianie danych lokalnych odtwórz seed:

```bash
npm run supabase:seed
```

## Vercel

Projekt ma gotowy `vercel.json` i osobny build, który nie narusza istniejącego pakietu Sites:

```bash
npm run build:vercel
```

W projekcie Vercel ustaw te same dwie zmienne dla środowisk Production, Preview i Development:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Output Directory to `dist-vercel`. Rewrite SPA do `index.html` jest już skonfigurowany.

## GitHub Pages

Repozytorium zawiera workflow `.github/workflows/deploy-pages.yml`, który po każdym pushu do `main` buduje i publikuje aplikację na GitHub Pages:

[https://usomsiadz.github.io/reflink-web/](https://usomsiadz.github.io/reflink-web/)

Pierwsze wdrożenie może wymagać wybrania `GitHub Actions` w `Settings → Pages → Build and deployment → Source`. Lokalny odpowiednik buildu:

```bash
npm run build:pages
```

Domyślnie GitHub Pages korzysta z bezpiecznego katalogu lokalnego i nie wymaga żadnych kluczy. Jeżeli strona ma czytać Supabase Cloud, dodaj w `Settings → Secrets and variables → Actions → Variables` wyłącznie publiczne zmienne:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Nie zapisuj w repozytorium `service_role`, haseł, prywatnych tokenów ani osobistych reflinków.

## Jak podpiąć prawdziwy reflink

Lokalny katalog nie zawiera prywatnych linków właściciela. Każdy program w zakładce `Reflinki` jest dlatego szary, nieklikalny i ma status `Niedostępne`; `source_url` służy wyłącznie administracyjnej weryfikacji. Po otrzymaniu własnego linku:

1. Otwórz rekord programu w Supabase Table Editor.
2. Wklej dokładny, osobisty HTTPS URL do `destination_url`; nie kopiuj tam `source_url`.
3. Ustaw `destination_type` na `personalized_referral` i `configured` na `true`.
4. Uzupełnij `owner_benefit_text`; `benefit_text` opisuje osobno korzyść użytkownika i może być pusty.
5. Zmień `status` na `active` dopiero po sprawdzeniu kwoty, terminu, publicznego kanału promocji i warunków.
6. Uaktualnij `benefit_label`, `valid_until`, `last_verified_at` i `public_promotion_allowed`.
7. Pozostaw `affiliate = true` — interfejs wyświetla wtedy `Materiał reklamowy`, a link otrzymuje `rel="sponsored noopener noreferrer"`.

Dezaktywacja wymaga ustawienia `status = unavailable`, `configured = false` oraz wyczyszczenia `destination_url` i `destination_type`. Ograniczenia bazy nie pozwalają pozostawić publicznego URL w rekordzie niedostępnym.

Programy bankowe i prywatne zaproszenia bywają przypisane do konkretnego konta. Nie publikuj kodu Revolut, ChatGPT ani banku, dopóki regulamin widoczny na Twoim koncie nie pozwala na taki kanał promocji.

## Weryfikacja

```bash
npm test
npm run build
npm run build:vercel
npm run build:pages
```

Pełny rejestr źródeł, odrzuconych kampanii i ryzyk znajduje się w `docs/research-offers-2026-08-22.md`.
