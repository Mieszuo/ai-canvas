export type EducationLevel = 'primary' | 'secondary_basic' | 'secondary_extended' | 'higher';
export type SubjectId = 'math' | 'physics' | 'chem' | 'cs' | 'general';

export interface MathTemplate {
  id: string;
  title: string;
  subject: SubjectId;
  category: string;
  description: string;
  educationLevel: EducationLevel | 'all';
  difficulty: 'Podstawowy' | 'Średni' | 'Rozszerzony' | 'Akademicki';
  sampleFormula: string;
  taskGoal: string;
  initialText: string;
  tags: string[];
}

export const ALL_TEMPLATES: MathTemplate[] = [
  // --- 1. OGÓLNE ---
  {
    id: 'blank-canvas',
    title: 'Pusta tablica',
    subject: 'general',
    category: 'Ogólne',
    description: 'Czysta, nieskończona przestrzeń robocza do dowolnych notatek i obliczeń.',
    educationLevel: 'all',
    difficulty: 'Podstawowy',
    sampleFormula: '\\text{Czysta tablica}',
    taskGoal: 'Dowolne obliczenia i notatki',
    initialText: '',
    tags: ['Czysta', 'Dowolny temat'],
  },

  // --- 2. SZKOŁA PODSTAWOWA (PRIMARY) ---
  {
    id: 'fractions-addition',
    title: 'Dodawanie i odejmowanie ułamków zwykłych',
    subject: 'math',
    category: 'Matematyka',
    description: 'Sprowadzanie ułamków do wspólnego mianownika i redukcja do postaci nieskracalnej: $\\frac{a}{b} + \\frac{c}{d}$.',
    educationLevel: 'primary',
    difficulty: 'Podstawowy',
    sampleFormula: '\\frac{1}{2} + \\frac{2}{3} =',
    taskGoal: 'Oblicz sumę ułamków: 1/2 + 2/3',
    initialText: '1/2 + 2/3 =',
    tags: ['Ułamki', 'Klasa 4-6', 'Podstawy'],
  },
  {
    id: 'linear-equations',
    title: 'Równania liniowe z jedną niewiadomą',
    subject: 'math',
    category: 'Matematyka',
    description: 'Przenoszenie wyrazów, redukcja wyrazów podobnych i wyznaczanie wartości $x$: $ax + b = c$.',
    educationLevel: 'primary',
    difficulty: 'Podstawowy',
    sampleFormula: '3x + 4 = 19',
    taskGoal: 'Rozwiąż równanie: 3x + 4 = 19',
    initialText: '3x + 4 = 19',
    tags: ['Równania', 'Klasa 7-8', 'Algebra'],
  },
  {
    id: 'physics-velocity-distance',
    title: 'Ruch jednostajny: Droga, prędkość i czas',
    subject: 'physics',
    category: 'Fizyka',
    description: 'Zależność między prędkością, drogą i czasem: $v = \\frac{s}{t}$. Przeliczanie jednostek km/h na m/s.',
    educationLevel: 'primary',
    difficulty: 'Podstawowy',
    sampleFormula: 'v = \\frac{s}{t}, \\quad s = 120\\text{ km}, \\; t = 2\\text{ h}',
    taskGoal: 'Wyznacz prędkość pojazdu: v = s/t dla s = 120 km, t = 2 h',
    initialText: 's = 120 km\nt = 2 h\nv = ?',
    tags: ['Kinematyka', 'Fizyka SP'],
  },

  // --- 3. SZKOŁA ŚREDNIA — PODSTAWA (SECONDARY_BASIC) ---
  {
    id: 'short-multiplication',
    title: 'Wzory skróconego mnożenia',
    subject: 'math',
    category: 'Matematyka',
    description: 'Kwadrat sumy $(a + b)^2 = a^2 + 2ab + b^2$, kwadrat różnicy oraz różnica kwadratów w praktyce.',
    educationLevel: 'secondary_basic',
    difficulty: 'Średni',
    sampleFormula: '(2x + 3)^2 =',
    taskGoal: 'Rozwiń wyrażenie za pomocą wzoru skróconego mnożenia: (2x + 3)^2',
    initialText: '(2x + 3)^2 =',
    tags: ['Wzory skróconego mnożenia', 'Algebra', 'Szkoła średnia'],
  },
  {
    id: 'quadratic-delta',
    title: 'Równania kwadratowe i wyróżnik Delta (Δ)',
    subject: 'math',
    category: 'Matematyka',
    description: 'Wyznaczanie współczynników $a, b, c$, obliczanie $\\Delta = b^2 - 4ac$ i pierwiastków $x_1, x_2$.',
    educationLevel: 'secondary_basic',
    difficulty: 'Średni',
    sampleFormula: '2x^2 - 5x + 2 = 0',
    taskGoal: 'Rozwiąż równanie kwadratowe: 2x^2 - 5x + 2 = 0',
    initialText: '2x^2 - 5x + 2 = 0',
    tags: ['Funkcja kwadratowa', 'Delta', 'Matura podstawowa'],
  },
  {
    id: 'arithmetic-sequence',
    title: 'Ciąg arytmetyczny — wyraz ogólny i suma',
    subject: 'math',
    category: 'Matematyka',
    description: 'Wyznaczanie różnicy ciągu $r$, $n$-tego wyrazu $a_n = a_1 + (n-1)r$ oraz sumy wyrazów $S_n$.',
    educationLevel: 'secondary_basic',
    difficulty: 'Średni',
    sampleFormula: 'a_1 = 3, \\; r = 4 \\implies a_{10} = ?',
    taskGoal: 'Wyznacz 10. wyraz ciągu arytmetycznego o a1 = 3 i r = 4',
    initialText: 'a_1 = 3\nr = 4\na_{10} = a_1 + (10 - 1)r = ?',
    tags: ['Ciągi', 'Matura podstawowa'],
  },
  {
    id: 'physics-newton-second-law',
    title: 'Druga zasada dynamiki Newtona',
    subject: 'physics',
    category: 'Fizyka',
    description: 'Związek siły wypadkowej, masy ciała i przyspieszenia: $F = m \\cdot a$.',
    educationLevel: 'secondary_basic',
    difficulty: 'Średni',
    sampleFormula: 'F = m \\cdot a, \\quad m = 5\\text{ kg}, \\; a = 2\\text{ m/s}^2',
    taskGoal: 'Oblicz siłę wypadkową działającą na ciało o masie 5 kg przy a = 2 m/s^2',
    initialText: 'm = 5 kg\na = 2 m/s^2\nF = m * a = ?',
    tags: ['Dynamika', 'Siła i masa', 'Fizyka średnia'],
  },
  {
    id: 'chemistry-molar-mass',
    title: 'Masa molowa i liczba moli (n = m / M)',
    subject: 'chem',
    category: 'Chemia',
    description: 'Przeliczanie masy substancji na liczbę moli: $n = \\frac{m}{M}$ z wykorzystaniem układu okresowego.',
    educationLevel: 'secondary_basic',
    difficulty: 'Średni',
    sampleFormula: 'n = \\frac{m}{M}, \\quad m = 36\\text{ g H}_2\\text{O}',
    taskGoal: 'Oblicz liczbę moli w 36 g wody (H2O, M = 18 g/mol)',
    initialText: 'm = 36 g H2O\nM = 18 g/mol\nn = m / M = ?',
    tags: ['Mole', 'Stechiometria', 'Chemia'],
  },
  {
    id: 'cs-binary-conversion',
    title: 'Systemy liczbowe: Zamiana dwójkowy ↔ dziesiętny',
    subject: 'cs',
    category: 'Informatyka',
    description: 'Konwersja liczb z systemu binarnego (zapis potęg dwójki $2^n$) na system dziesiętny.',
    educationLevel: 'secondary_basic',
    difficulty: 'Średni',
    sampleFormula: '(101101)_2 = ?_{10}',
    taskGoal: 'Zamień liczbę binarną 101101_2 na system dziesiętny',
    initialText: '1*2^5 + 0*2^4 + 1*2^3 + 1*2^2 + 0*2^1 + 1*2^0 =',
    tags: ['Binarne', 'Systemy liczbowe', 'Informatyka'],
  },

  // --- 4. SZKOŁA ŚREDNIA — ROZSZERZENIE (SECONDARY_EXTENDED) ---
  {
    id: 'calculus-derivatives',
    title: 'Pochodna funkcji i wyznaczanie ekstremów',
    subject: 'math',
    category: 'Matematyka',
    description: 'Obliczanie pochodnej $f\'(x)$, badanie monotoniczności oraz punktów krytycznych $f\'(x) = 0$.',
    educationLevel: 'secondary_extended',
    difficulty: 'Rozszerzony',
    sampleFormula: 'f(x) = x^3 - 6x^2 + 9x + 1 \\implies f\'(x) = ?',
    taskGoal: 'Wyznacz pochodną funkcji f(x) = x^3 - 6x^2 + 9x + 1 i znajdź ekstrema',
    initialText: 'f(x) = x^3 - 6x^2 + 9x + 1\nf\'(x) = ?',
    tags: ['Pochodne', 'Analiza', 'Matura rozszerzona'],
  },
  {
    id: 'polynomials-bezout',
    title: 'Wielomiany i Twierdzenie Bézouta',
    subject: 'math',
    category: 'Matematyka',
    description: 'Rozkład wielomianu na czynniki, szukanie pierwiastków wymiernych i dzielenie schematem Hornera: $W(x) = 0$.',
    educationLevel: 'secondary_extended',
    difficulty: 'Rozszerzony',
    sampleFormula: 'W(x) = x^3 - 3x^2 - 4x + 12 = 0',
    taskGoal: 'Rozłóż wielomian W(x) = x^3 - 3x^2 - 4x + 12 na czynniki liniowe',
    initialText: 'W(x) = x^3 - 3x^2 - 4x + 12 = 0',
    tags: ['Wielomiany', 'Bézout', 'Matura rozszerzona'],
  },
  {
    id: 'physics-projectile-motion',
    title: 'Rzut ukośny w polu grawitacyjnym',
    subject: 'physics',
    category: 'Fizyka',
    description: 'Rozkład prędkości początkowej na osie OX i OY: $v_{0x} = v_0 \\cos\\alpha$, $v_{0y} = v_0 \\sin\\alpha$.',
    educationLevel: 'secondary_extended',
    difficulty: 'Rozszerzony',
    sampleFormula: 'x(t) = v_0 \\cos\\alpha \\cdot t, \\quad y(t) = v_0 \\sin\\alpha \\cdot t - \\frac{gt^2}{2}',
    taskGoal: 'Wyprowadź zasięg rzutu ukośnego dla prędkości początkowej v0 i kąta alfa',
    initialText: 'v_0 = 20 m/s, alpha = 30 deg, g = 9.81 m/s^2\nZ = (v_0^2 * sin(2*alpha)) / g = ?',
    tags: ['Rzut ukośny', 'Grawitacja', 'Fizyka rozszerzona'],
  },

  // --- 5. STUDIA WYŻSZE (HIGHER) ---
  {
    id: 'higher-indefinite-integral',
    title: 'Całki nieoznaczone — metoda przez podstawienie',
    subject: 'math',
    category: 'Matematyka',
    description: 'Całkowanie funkcji: $\\int f(g(x)) g\'(x) dx$ z wykorzystaniem podstawienia $t = g(x)$ oraz $dt = g\'(x)dx$.',
    educationLevel: 'higher',
    difficulty: 'Akademicki',
    sampleFormula: '\\int 2x \\cdot e^{x^2} \\, dx =',
    taskGoal: 'Oblicz całkę nieoznaczoną przez podstawienie: ∫ 2x * e^(x^2) dx',
    initialText: 'int 2x * e^(x^2) dx\nPodstawienie: t = x^2, dt = 2x dx\nint e^t dt = ?',
    tags: ['Całki', 'Analiza matematyczna', 'Studia'],
  },
  {
    id: 'higher-matrix-multiplication',
    title: 'Macierze: Mnożenie i wyznacznik det(A)',
    subject: 'math',
    category: 'Matematyka',
    description: 'Mnożenie macierzy wymiaru $2\\times 2$ / $3\\times 3$ oraz obliczanie wyznacznika $\\det(A)$ metodą Sarrusa.',
    educationLevel: 'higher',
    difficulty: 'Akademicki',
    sampleFormula: '\\det\\begin{pmatrix} 2 & 3 \\\\ 1 & 4 \\end{pmatrix} = 2\\cdot 4 - 3\\cdot 1 =',
    taskGoal: 'Oblicz wyznacznik macierzy 2x2: det([[2, 3], [1, 4]])',
    initialText: 'det [[2, 3], [1, 4]] = 2*4 - 3*1 = ?',
    tags: ['Algebra liniowa', 'Macierze', 'Studia'],
  },
  {
    id: 'cs-algorithm-complexity',
    title: 'Złożoność obliczeniowa i notacja Duże O',
    subject: 'cs',
    category: 'Informatyka',
    description: 'Analiza asymptotyczna algorytmów sortowania (MergeSort, QuickSort): $\\mathcal{O}(n \\log n)$.',
    educationLevel: 'higher',
    difficulty: 'Akademicki',
    sampleFormula: 'T(n) = 2T\\left(\\frac{n}{2}\\right) + \\mathcal{O}(n) \\implies \\mathcal{O}(n \\log n)',
    taskGoal: 'Rozwiąż równanie rekurencyjne Master Theorem dla T(n) = 2T(n/2) + O(n)',
    initialText: 'T(n) = 2T(n/2) + O(n)\na = 2, b = 2, f(n) = n\nZłożoność = ?',
    tags: ['Algorytmy', 'Złożoność', 'Informatyka akademicka'],
  },
];

export const MATH_TEMPLATES = ALL_TEMPLATES;

/**
 * Filter templates matching user's selected subjects and education level
 */
export function getTemplatesForUser(
  subjects: string[] = ['math'],
  educationLevel: string = 'secondary_basic'
): MathTemplate[] {
  // Always include blank canvas
  const blank = ALL_TEMPLATES.find((t) => t.id === 'blank-canvas')!;

  const matched = ALL_TEMPLATES.filter((t) => {
    if (t.id === 'blank-canvas') return false;

    // Check subject
    const subjectMatch =
      subjects.includes('general') ||
      subjects.includes(t.subject) ||
      (subjects.length === 0 && t.subject === 'math');

    // Check education level
    const levelMatch =
      t.educationLevel === 'all' ||
      t.educationLevel === educationLevel;

    return subjectMatch && levelMatch;
  });

  // If filtered list is small, backfill with adjacent templates in chosen subjects
  if (matched.length < 3) {
    const fallback = ALL_TEMPLATES.filter(
      (t) =>
        t.id !== 'blank-canvas' &&
        (subjects.includes(t.subject) || t.subject === 'math') &&
        !matched.some((m) => m.id === t.id)
    );
    return [blank, ...matched, ...fallback].slice(0, 8);
  }

  return [blank, ...matched].slice(0, 8);
}

export function getTemplateById(id: string): MathTemplate | undefined {
  return ALL_TEMPLATES.find((t) => t.id === id);
}
