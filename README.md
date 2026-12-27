<div align="center">

<a href="https://usomsiadz.github.io/reflink-web/"><img src="docs/assets/cover.jpg" alt="Katalog zniżek studenckich: Studiuj więcej. Płać mniej." width="100%"></a>

# reflink.

**Zniżki studenckie dla Polski. Każda ze źródłem, warunkami i datą weryfikacji.**

[![Strona](https://img.shields.io/badge/strona-otwórz-1261E9?style=flat-square)](https://usomsiadz.github.io/reflink-web/)
[![Wdrożenie](https://github.com/USomsiadZ/reflink-web/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/USomsiadZ/reflink-web/actions/workflows/deploy-pages.yml)
[![Projekt utrzymywany](https://img.shields.io/badge/projekt-utrzymywany-22B978?style=flat-square)](https://github.com/USomsiadZ/reflink-web/commits/main)
[![Aktualizacja](https://img.shields.io/badge/aktualizacja-27.12.2026-151515?style=flat-square)](docs/research-offers-2026-12-27.md)
[![Ostatni commit](https://img.shields.io/github/last-commit/USomsiadZ/reflink-web?style=flat-square&label=ostatni%20commit&color=656565)](https://github.com/USomsiadZ/reflink-web/commits/main)

[**Otwórz katalog**](https://usomsiadz.github.io/reflink-web/) · [Co się zmieniło](#ostatnia-aktualizacja-27122026) · [Uruchom lokalnie](#uruchomienie)

</div>

## Co jest w środku

| | |
| --- | --- |
| **103 oferty studenckie** | 48 z nich nic nie kosztuje |
| **39 benefitów GitHub Student Pack** | zebranych w jednym rozwijanym wierszu |
| **Wyszukiwarka i filtry** | po nazwie, kategorii i cenie 0 zł |
| **Data weryfikacji przy każdej ofercie** | oferty z terminem znikają same po jego upływie |
| **Jawne oznaczenia** | niepewne oferty mają etykietę `Do weryfikacji`, a reflinki `Materiał reklamowy` |

## Ostatnia aktualizacja: 27.12.2026

Projekt jest utrzymywany. W tej aktualizacji:

- **Dodane:** Microsoft 365 Personal −50%, Bulk, EMP, Kinguin oraz Boot.dev, Tower i Requestly w GitHub Student Pack.
- **Zmienione:** 1Password daje 2 lata zamiast roku, SOLIDWORKS Design Standard jest darmowy, a Ryanair z kartą ESN daje 15% bez bagażu.
- **Kończy się:** rok Google AI Plus za 0 zł trzeba aktywować do 31.12.2026.
- **Usunięte:** Miro Education, PomoDone, wygasły kod FlixBus i Lenovo, które nie ma w Polsce strony dla studentów.

Pełna lista ze źródłami: [aktualizacja 27.12.2026](docs/research-offers-2026-12-27.md) i [pierwsze badanie 22.08.2026](docs/research-offers-2026-08-22.md).

## Wygląd

<table>
<tr>
<td width="74%"><img src="docs/assets/desktop.jpg" alt="Widok na komputerze z rozwiniętą ofertą Notion Plus"></td>
<td width="26%"><img src="docs/assets/mobile.jpg" alt="Widok na telefonie"></td>
</tr>
</table>

Styl nazywa się **Reflink Quiet Editorial**: ciepłe tło, szeryfowy nagłówek, cienkie linie i dużo wolnego miejsca.

| Rola | Kolor lub krój |
| --- | --- |
| Tło | ![](https://img.shields.io/badge/-F7F5F1-F7F5F1?style=flat-square) `#F7F5F1` |
| Tekst | ![](https://img.shields.io/badge/-151515-151515?style=flat-square) `#151515` |
| Akcja | ![](https://img.shields.io/badge/-1261E9-1261E9?style=flat-square) `#1261E9` |
| Za darmo | ![](https://img.shields.io/badge/-22B978-22B978?style=flat-square) `#22B978` |
| Nagłówki | DM Serif Display |
| Interfejs | Manrope |

## Uruchomienie

Potrzebujesz Node.js 20 lub nowszego.

```bash
npm install
npm run dev
```

Bez pliku `.env.local` aplikacja czyta `src/data/offers.js`. To celowy tryb lokalny, a nie błąd konfiguracji.

| Polecenie | Co robi |
| --- | --- |
| `npm run dev` | uruchamia stronę lokalnie |
| `npm run dev:mobile` | udostępnia stronę telefonowi w tej samej sieci Wi-Fi |
| `npm run build` | buduje wersję Sites, wymaganą przed testami |
| `npm test` | sprawdza katalog, interfejs i build Sites |
| `npm run build:pages` | buduje wersję dla GitHub Pages |
| `npm run build:vercel` | buduje wersję dla Vercel |
| `npm run supabase:seed` | odtwarza `supabase/seed.sql` z lokalnych danych |

**Technologie:** React 19, Vite 6, Supabase (opcjonalnie) i GitHub Pages.

## Konfiguracja

<details>
<summary><strong>Telefon w sieci lokalnej</strong></summary>

Komputer i telefon muszą być połączone z tą samą siecią Wi-Fi. Na komputerze uruchom:

```bash
npm run dev:mobile
```

Skrypt wypisze gotowy adres, na przykład `http://192.168.1.44:5173`. Otwórz go w Safari albo Chrome na telefonie. Node.js i zależności pozostają wyłącznie na komputerze; telefon działa jak zwykła przeglądarka. Bez konfiguracji Supabase aplikacja użyje lokalnego katalogu.

Jeżeli adres nie otwiera się, sprawdź, czy oba urządzenia są w tej samej sieci bez izolacji klientów oraz czy zapora macOS/Windows pozwala Node.js przyjmować połączenia. Nie udostępniaj tego portu bezpośrednio do publicznego Internetu.

</details>

<details>
<summary><strong>Supabase Cloud</strong></summary>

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

</details>

<details>
<summary><strong>GitHub Pages</strong></summary>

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

</details>

<details>
<summary><strong>Vercel</strong></summary>

Projekt ma gotowy `vercel.json` i osobny build, który nie narusza istniejącego pakietu Sites:

```bash
npm run build:vercel
```

W projekcie Vercel ustaw te same dwie zmienne dla środowisk Production, Preview i Development:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Output Directory to `dist-vercel`. Rewrite SPA do `index.html` jest już skonfigurowany.

</details>

<details>
<summary><strong>Podpięcie własnego reflinka</strong></summary>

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

</details>
