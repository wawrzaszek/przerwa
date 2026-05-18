// Harmonogram dzwonków dla konkretnej szkoły (na podstawie dostarczonego planu)
// Początek i koniec podane w formacie HH:MM
const schedule = [
    { start: "07:10", end: "07:55" }, // Lekcja 0
    { start: "08:00", end: "08:45" }, // Lekcja 1
    { start: "08:55", end: "09:40" }, // Lekcja 2
    { start: "09:50", end: "10:35" }, // Lekcja 3
    { start: "10:45", end: "11:30" }, // Lekcja 4
    { start: "11:50", end: "12:35" }, // Lekcja 5
    { start: "12:45", end: "13:30" }, // Lekcja 6
    { start: "13:40", end: "14:25" }, // Lekcja 7
    { start: "14:35", end: "15:20" }, // Lekcja 8
    { start: "15:25", end: "16:10" }  // Lekcja 9
];

/**
 * Konwertuje ciąg znaków czasu (np. "08:00") na minuty od północy.
 * Ułatwia to późniejsze porównywanie czasów w celu sprawdzenia, w którym momencie jesteśmy.
 * @param {string} timeStr - Czas w formacie "HH:MM"
 * @returns {number} Czas przeliczony na minuty (np. "01:30" to 90 minut)
 */
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

// Przetwarzamy nasz harmonogram, aby dla każdej lekcji mieć również czas
// rozpoczęcia i zakończenia zapisany w minutach od północy.
const parsedSchedule = schedule.map((lesson, index) => ({
    index: index,
    startMin: timeToMinutes(lesson.start),
    endMin: timeToMinutes(lesson.end),
    startTime: lesson.start,
    endTime: lesson.end
}));

/**
 * Główna funkcja aktualizująca stan odliczania na ekranie.
 * Jest ona cyklicznie uruchamiana co sekundę.
 */
function updateTimer() {
    const now = new Date();
    // Pobieramy aktualny czas i również przeliczamy go na minuty od północy
    const currentMin = now.getHours() * 60 + now.getMinutes();
    
    let statusText = "Poza lekcjami";
    let targetTime = null; // Obiekt przechowujący czas, do którego odliczamy
    let lessonInfoText = "";

    // Przechodzimy przez wszystkie lekcje w pętli, aby znaleźć, w którym momencie dnia się znajdujemy
    for (let i = 0; i < parsedSchedule.length; i++) {
        const lesson = parsedSchedule[i];

        // 1. Sprawdzamy, czy aktualnie TRWA ta konkretna lekcja
        if (currentMin >= lesson.startMin && currentMin < lesson.endMin) {
            statusText = `Trwa lekcja ${lesson.index}`;
            // Skoro trwa lekcja, naszym celem odliczania jest jej koniec (czyli początek przerwy)
            targetTime = { hours: Math.floor(lesson.endMin / 60), minutes: lesson.endMin % 60, seconds: 0 };
            lessonInfoText = `Koniec lekcji o ${lesson.endTime}`;
            break; // Znaleźliśmy odpowiedni moment, nie musimy dalej przeszukiwać pętli
        }

        // 2. Sprawdzamy, czy aktualnie trwa PRZERWA przed tą lekcją
        if (i > 0) {
            const prevLesson = parsedSchedule[i - 1];
            // Przerwa to czas między końcem poprzedniej lekcji a początkiem obecnej
            if (currentMin >= prevLesson.endMin && currentMin < lesson.startMin) {
                statusText = `Przerwa przed lekcją ${lesson.index}`;
                // Na przerwie celem odliczania jest początek nadchodzącej lekcji
                targetTime = { hours: Math.floor(lesson.startMin / 60), minutes: lesson.startMin % 60, seconds: 0 };
                lessonInfoText = `Początek lekcji o ${lesson.startTime}`;
                break;
            }
        } else {
            // Sytuacja wyjątkowa: rano, zanim jeszcze zacznie się pierwsza lekcja w planie
            if (currentMin < lesson.startMin) {
                statusText = "Przed lekcjami";
                targetTime = { hours: Math.floor(lesson.startMin / 60), minutes: lesson.startMin % 60, seconds: 0 };
                lessonInfoText = `Pierwsza lekcja o ${lesson.startTime}`;
                break;
            }
        }
    }

    // 3. Sprawdzamy, czy jesteśmy już po zakończeniu wszystkich lekcji przewidzianych na dany dzień
    if (!targetTime && currentMin >= parsedSchedule[parsedSchedule.length - 1].endMin) {
        statusText = "Koniec lekcji na dziś!";
        document.getElementById('timer').textContent = "--:--:--";
        document.getElementById('lesson-info').textContent = "Czas na odpoczynek :)";
        document.getElementById('status').textContent = statusText;
        return; // Zakończ funkcję, nic więcej nie odliczamy
    }

    // Obliczanie samego odliczania
    // Jeśli mamy zdefiniowany cel odliczania (np. koniec aktualnej lekcji lub koniec przerwy)
    if (targetTime) {
        // Tworzymy nowy obiekt daty reprezentujący punkt w czasie, do którego odliczamy (dzisiaj)
        const targetDate = new Date();
        targetDate.setHours(targetTime.hours, targetTime.minutes, targetTime.seconds, 0);

        // Obliczamy różnicę w czasie między "teraz" a "celem" (wynik w milisekundach)
        let diffMs = targetDate - now;

        // Zabezpieczenie przed ujemnym wynikiem (np. jeśli skrypt zadziała z mikrosekundowym opóźnieniem równo w sekundę zero)
        if (diffMs < 0) diffMs = 0;

        // Przeliczamy milisekundy na godziny, minuty i sekundy
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);

        // Formatujemy wynik - dodajemy zera z przodu jeśli potrzeba, by zachować ładny format HH:MM:SS (np. z 9:5:2 robimy 09:05:02)
        const formattedTime = [
            String(diffHours).padStart(2, '0'),
            String(diffMinutes).padStart(2, '0'),
            String(diffSeconds).padStart(2, '0')
        ].join(':');

        // Wstawiamy przygotowane dane do naszego pliku HTML, aby użytkownik je zobaczył
        document.getElementById('timer').textContent = formattedTime;
        document.getElementById('status').textContent = statusText;
        document.getElementById('lesson-info').textContent = lessonInfoText;
    }
}

// Uruchamiamy funkcję aktualizującą cyklicznie co 1000 milisekund (czyli co sekundę)
setInterval(updateTimer, 1000);

// Wywołujemy funkcję "z palca" natychmiast przy załadowaniu strony
// W przeciwnym razie przez pierwszą sekundę widzielibyśmy napis z HTML ("00:00:00")
updateTimer();
