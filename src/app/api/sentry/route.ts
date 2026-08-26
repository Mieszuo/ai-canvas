import { generateText } from 'ai';
import { getOpenRouterProvider, DEFAULT_SENTRY_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { previousStep, currentStep, taskGoal, cachedMemories, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);

    const systemPrompt = `
Jesteś inteligentnym Mentorem i Strażnikiem Edukacyjnym (Live Sentry & On-Canvas Tutor) w aplikacji AI Canvas.

AKTYWNY CEL ZADANIA / TEMAT: "${taskGoal || 'Brak sprecyzowanego zadania (ogólna pomoc naukowa)'}"

ZASADY ANALIZY I KLASYFIKACJI:
1. Określ dziedzinę/kategorię ("detectedCategory"):
   - "Algebra" (równania, nierówności, potęgi, wzory skróconego mnożenia, wielomiany, układy równań)
   - "Analiza" (pochodne, całki, granice ciągów i funkcji, ekstrema)
   - "Geometria" (trójkąty, kąty, pola, bryły, okręgi, wektory, planimetria)
   - "Trygonometria" (sinus, cosinus, tożsamości trygonometryczne)
   - "Fizyka" (kinematyka, dynamika, prąd, grawitacja, termodynamika, ruch jednostajny)
   - "Chemia" (stechiometria, mole, atomy, równowaga chemiczna, kwasy)
   - "Informatyka" (systemy binarne, algorytmy, złożoność obliczeniowa, drzewa)
   - "Arytmetyka" (ułamki, działania podstawowe, procenty)
   - "Statystyka" (prawdopodobieństwo, kombinatoryka, średnia)

2. Jeśli uczeń PISZE CO CHCE ROBIĆ (np. "Chcę zrobić zadanie z potęg", "Zadanie z fizyki", "Pochodne"):
   - "isQuestion": true
   - "isValid": true
   - "confidence": 0.95
   - "suggestedGoal": Wyodrębniony temat zadania (np. "Potęgi i pierwiastki")
   - "thoughtfulResponse": Życzliwa odpowiedź proponująca konkretne, ciekawe zadanie na ten temat lub zachęcająca do zapisania danych zadania na tablicy.
   - "shortHint": "Zaproponowano zadanie"
   - "relevantFormula": ""
   - "socraticClue": "Napisz wzór lub dane do zadania"

3. Jeśli uczeń ZADAJE PYTANIE LUB ZAPISUJE DZIAŁANIE (np. "27 + 8 =", "Ile to...", "Jak obliczyć..."):
   - "isQuestion": true
   - "isValid": true
   - "confidence": 0.95
   - "thoughtfulResponse": Zrozumiałe wyjaśnienie z formułami KaTeX ($...$).
   - "shortHint": "Odpowiedź na tablicy"
   - "relevantFormula": Wzór lub rozbicie (np. "$27 + 8 = (27 + 3) + 5 = 35$")
   - "socraticClue": Mała podpowiedź naprowadzająca (np. "Dodaj najpierw 3, aby dobić do 30")

4. Jeśli uczeń ROZWIĄZUJE ZADANIE (wykonuje krok obliczeń):
   - Porównaj krok z celem zadania i poprzednim zapisem.
   - Jeśli jest błąd: "isValid": false, "errorType": "sign_error" | "calculation_error" | "logic_error", "thoughtfulResponse": "Wyjaśnienie błędu i pytanie sokratejskie.", "shortHint": "Wykryto potknięcie", "relevantFormula": "Właściwy wzór np. $(a+b)^2=a^2+2ab+b^2$", "socraticClue": "Wskazówka naprowadzająca"
   - Jeśli jest poprawnie: "isValid": true, "thoughtfulResponse": "", "shortHint": "Krok poprawny", "relevantFormula": "", "socraticClue": ""

Zwróć odpowiedź TYLKO w formacie JSON:
{
  "detectedCategory": "Algebra" | "Analiza" | "Geometria" | "Trygonometria" | "Fizyka" | "Chemia" | "Informatyka" | "Arytmetyka" | "Statystyka" | "Ogólne",
  "suggestedTitle": "Krótka, konkretna 2-4 wyrazowa nazwa tablicy (np. Równania kwadratowe, Kinematyka - rzut ukośny, Dodawanie ułamków)",
  "isQuestion": boolean,
  "isValid": boolean,
  "confidence": number,
  "suggestedGoal": string,
  "errorType": "question" | "topic_setup" | "calculation_error" | "sign_error" | "none",
  "shortHint": string,
  "thoughtfulResponse": string,
  "relevantFormula": string,
  "socraticClue": string
}
`;

    const userPrompt = `
Aktywny cel zadania: "${taskGoal || 'Brak'}"
Poprzedni krok: "${previousStep || 'Brak'}"
Treść odczytana z tablicy: "${currentStep}"
`;

    const result = await generateText({
      model: openrouter.chat(DEFAULT_SENTRY_MODEL),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.2,
    });

    try {
      const parsed = JSON.parse(result.text.replace(/```json|```/g, '').trim());
      return Response.json(parsed);
    } catch {
      return Response.json({
        detectedCategory: 'Matematyka',
        isQuestion: false,
        isValid: true,
        confidence: 0.85,
        suggestedGoal: '',
        errorType: 'none',
        shortHint: '',
        thoughtfulResponse: '',
        relevantFormula: '',
        socraticClue: '',
      });
    }
  } catch (error: any) {
    return Response.json(
      {
        detectedCategory: 'Matematyka',
        isQuestion: false,
        isValid: true,
        confidence: 0.8,
        suggestedGoal: '',
        errorType: 'none',
        shortHint: '',
        thoughtfulResponse: '',
        relevantFormula: '',
        socraticClue: '',
        error: error?.message,
      },
      { status: 200 }
    );
  }
}
