// Harmonogram dzwonków dla konkretnej szkoły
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

// Przedmioty według planu (dzień tygodnia -> numer lekcji -> przedmiot)
// 1 = Poniedziałek, 2 = Wtorek, 3 = Środa, 4 = Czwartek, 5 = Piątek
const subjects = {
    1: { // Poniedziałek
        1: "Biologia", 2: "J. polski", 3: "J. polski", 4: "Prac. stron i apl. inter.", 5: "Prac. stron i apl. inter.", 6: "J. niemiecki", 7: "Fizyka", 8: "Fizyka"
    },
    2: { // Wtorek
        1: "Z. z wych.", 2: "J. polski", 3: "Matematyka", 4: "Matematyka", 5: "Historia", 6: "Jęz. ang. zaw.", 7: "Jęz. ang. zaw."
    },
    3: { // Środa
        2: "Prac. grafiki komp.", 3: "Prac. grafiki komp.", 4: "Prac. apl. deskt. i mobil.", 5: "Prac. apl. deskt. i mobil.", 6: "Prac. stron i apl. inter.", 7: "Pracownia baz danych", 8: "Pracownia baz danych"
    },
    4: { // Czwartek
        1: "Matematyka", 2: "Matematyka", 3: "Geografia", 4: "WF", 5: "J. angielski", 6: "J. angielski", 7: "Syst. baz danych"
    },
    5: { // Piątek
        1: "Witr. i apl. int.", 2: "WF", 3: "WF", 4: "Informatyka", 5: "J. angielski", 6: "Zajęcia rewalidacyjne"
    }
};

/**
 * Konwertuje ciąg znaków czasu (np. "08:00") na minuty od północy.
 */
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

const parsedSchedule = schedule.map((lesson, index) => ({
    index: index,
    startMin: timeToMinutes(lesson.start),
    endMin: timeToMinutes(lesson.end),
    startTime: lesson.start,
    endTime: lesson.end
}));

/**
 * Główna funkcja aktualizująca stan odliczania na ekranie.
 */
function updateTimer() {
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    const currentDay = now.getDay(); // 0 - Niedziela, 1 - Poniedziałek, ..., 6 - Sobota
    
    let statusText = "Poza lekcjami";
    let targetTime = null;
    let lessonInfoText = "";
    let subjectText = ""; // Zmienna przechowująca nazwę przedmiotu

    // Sprawdzamy, czy jesteśmy już po zakończeniu wszystkich lekcji przewidzianych na dany dzień
    if (currentMin >= parsedSchedule[parsedSchedule.length - 1].endMin) {
        statusText = "Koniec lekcji na dziś!";
        document.getElementById('timer').textContent = "--:--:--";
        document.getElementById('lesson-info').textContent = "Czas na odpoczynek :)";
        document.getElementById('status').textContent = statusText;
        document.getElementById('subject').textContent = "";
        return;
    }

    for (let i = 0; i < parsedSchedule.length; i++) {
        const lesson = parsedSchedule[i];

        // 1. Sprawdzamy, czy aktualnie TRWA ta konkretna lekcja
        if (currentMin >= lesson.startMin && currentMin < lesson.endMin) {
            statusText = `Trwa lekcja ${lesson.index}`;
            targetTime = { hours: Math.floor(lesson.endMin / 60), minutes: lesson.endMin % 60, seconds: 0 };
            lessonInfoText = `Koniec lekcji o ${lesson.endTime}`;
            
            // Pobieramy przedmiot z planu dla danego dnia i numeru lekcji
            if (subjects[currentDay] && subjects[currentDay][lesson.index]) {
                subjectText = subjects[currentDay][lesson.index];
            } else {
                subjectText = "Okienko / Brak zajęć";
            }
            break;
        }

        // 2. Sprawdzamy, czy aktualnie trwa PRZERWA przed tą lekcją
        if (i > 0) {
            const prevLesson = parsedSchedule[i - 1];
            if (currentMin >= prevLesson.endMin && currentMin < lesson.startMin) {
                statusText = `Przerwa przed lekcją ${lesson.index}`;
                targetTime = { hours: Math.floor(lesson.startMin / 60), minutes: lesson.startMin % 60, seconds: 0 };
                lessonInfoText = `Początek lekcji o ${lesson.startTime}`;
                
                // Informacja o nadchodzącym przedmiocie
                if (subjects[currentDay] && subjects[currentDay][lesson.index]) {
                    subjectText = `Następna: ${subjects[currentDay][lesson.index]}`;
                }
                break;
            }
        } else {
            // Rano, zanim jeszcze zacznie się pierwsza lekcja w planie
            if (currentMin < lesson.startMin) {
                statusText = "Przed lekcjami";
                targetTime = { hours: Math.floor(lesson.startMin / 60), minutes: lesson.startMin % 60, seconds: 0 };
                lessonInfoText = `Pierwsza lekcja o ${lesson.startTime}`;
                
                // Znajdowanie pierwszego przedmiotu w danym dniu
                let firstLessonIndex = 1;
                while (firstLessonIndex <= 9 && !(subjects[currentDay] && subjects[currentDay][firstLessonIndex])) {
                    firstLessonIndex++;
                }
                
                if (subjects[currentDay] && subjects[currentDay][firstLessonIndex]) {
                    subjectText = `Pierwsza: ${subjects[currentDay][firstLessonIndex]} (Lekcja ${firstLessonIndex})`;
                }
                break;
            }
        }
    }

    if (targetTime) {
        const targetDate = new Date();
        targetDate.setHours(targetTime.hours, targetTime.minutes, targetTime.seconds, 0);

        let diffMs = targetDate - now;
        if (diffMs < 0) diffMs = 0;

        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);

        const formattedTime = [
            String(diffHours).padStart(2, '0'),
            String(diffMinutes).padStart(2, '0'),
            String(diffSeconds).padStart(2, '0')
        ].join(':');

        document.getElementById('timer').textContent = formattedTime;
        document.getElementById('status').textContent = statusText;
        document.getElementById('lesson-info').textContent = lessonInfoText;
        document.getElementById('subject').textContent = subjectText;
    }
}

setInterval(updateTimer, 1000);
updateTimer();
