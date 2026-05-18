# Odliczanie Szkolne

Prosta i minimalistyczna aplikacja webowa służąca do odliczania czasu do końca obecnej lekcji lub do końca trwającej przerwy. 

## Funkcje
- Wyświetlanie aktualnego statusu (np. "Trwa lekcja 4", "Przerwa przed lekcją 5").
- Odliczanie na żywo co do sekundy do najbliższego dzwonka (początek/koniec lekcji).
- Informacja o godzinie rozpoczęcia lub zakończenia odliczanej aktywności.
- Minimalistyczny i czytelny design.

## Uruchomienie
Projekt nie wymaga żadnego serwera lokalnego ani procesów budowania. Wystarczy otworzyć plik `index.html` w dowolnej nowoczesnej przeglądarce internetowej (np. Chrome, Firefox, Safari).

## Dostosowanie planu lekcji
Plan lekcji (w tym godziny dzwonków) jest zdefiniowany w pliku `script.js` w zmiennej tablicowej `schedule`. 

Aby go dostosować do własnych potrzeb, wystarczy edytować godziny rozpoczęcia i zakończenia poszczególnych lekcji w formacie `HH:MM`.

```javascript
const schedule = [
    { start: "07:10", end: "07:55" }, // Lekcja 0
    { start: "08:00", end: "08:45" }, // Lekcja 1
    // ... tutaj dodaj lub zmień kolejne lekcje
];
```
