export interface MathTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  difficulty: 'Podstawowy' | 'Średni' | 'Rozszerzony';
  sampleFormula: string;
  tags: string[];
}

export const MATH_TEMPLATES: MathTemplate[] = [
  {
    id: 'blank-canvas',
    title: 'Pusta tablica',
    category: 'Ogólne',
    description: 'Czysta, nieskończona przestrzeń robocza do dowolnych notatek i obliczeń.',
    difficulty: 'Podstawowy',
    sampleFormula: '\\text{Zacznij pisać...}',
    tags: ['Czysta', 'Dowolny temat'],
  },
  {
    id: 'linear-equations',
    title: 'Równania liniowe z jedną niewiadomą',
    category: 'Matematyka',
    description: 'Ćwiczenia z przenoszenia wyrazów, redukcji i wyznaczania niewiadomej x.',
    difficulty: 'Podstawowy',
    sampleFormula: '2x + 5 = 17',
    tags: ['Algebra', 'Równania', 'Klasa 7-8'],
  },
  {
    id: 'short-multiplication',
    title: 'Wzory skróconego mnożenia',
    category: 'Matematyka',
    description: 'Kwadrat sumy, kwadrat różnicy oraz różnica kwadratów w praktyce.',
    difficulty: 'Średni',
    sampleFormula: '(a + b)^2 = a^2 + 2ab + b^2',
    tags: ['Algebra', 'Szkoła średnia'],
  },
  {
    id: 'quadratic-equations',
    title: 'Równania kwadratowe i Delta',
    category: 'Matematyka',
    description: 'Wyznaczanie wyróżnika delta, pierwiastków x1 i x2 oraz postaci iloczynowej.',
    difficulty: 'Średni',
    sampleFormula: 'ax^2 + bx + c = 0',
    tags: ['Matura', 'Funkcja kwadratowa'],
  },
];

export function getTemplateById(id: string): MathTemplate | undefined {
  return MATH_TEMPLATES.find((t) => t.id === id);
}
