export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export type TopicName =
  | 'Curved Graphs & Calculus'
  | 'Symmetry'
  | 'Circle Theorems'
  | 'Histograms'
  | 'Cumulative Frequency';

export type DiagramKind =
  | 'none'
  | 'q3_parabola_roots'
  | 'q4_simultaneous_graph'
  | 'q6_exponential_sketch'
  | 'q7_value_table'
  | 'q8_tangent_gradient'
  | 'q11_symmetry_letters'
  | 'q12_rotational_pinwheel'
  | 'q13_cuboid'
  | 'q14_square_cuboid'
  | 'q15_pentagonal_prism'
  | 'q16_chord_radius'
  | 'q17_chord_distance'
  | 'q18_equal_chords'
  | 'q19_equidistant_chords'
  | 'q20_two_tangents'
  | 'q21_semicircle_angle'
  | 'q22_semicircle_sides'
  | 'q23_semicircle_algebra'
  | 'q24_tangent_radius'
  | 'q25_tangents_quad'
  | 'q26_angle_centre'
  | 'q27_reflex_centre'
  | 'q28_same_segment'
  | 'q29_intersecting_chords'
  | 'q30_cyclic_quad'
  | 'q31_alternate_segment'
  | 'q32_alternate_segment_triangle'
  | 'q33_height_histogram'
  | 'q35_fd_histogram'
  | 'q36_mass_table'
  | 'q37_cf_table'
  | 'q38_marks_ogive'
  | 'q43_plants_ogive';

export interface QuestionOption {
  label: OptionLetter;
  text: string;
}

export interface WorksheetQuestion {
  id: number;
  topic: TopicName;
  subtopic: string;
  track: 'Remedial Core' | 'Enrichment Extension';
  prompt: string;
  diagram: DiagramKind;
  options: QuestionOption[];
  correctOption: OptionLetter;
  hint: string;
  workedSolution: string;
}

export const TOPIC_ORDER: TopicName[] = [
  'Curved Graphs & Calculus',
  'Symmetry',
  'Circle Theorems',
  'Histograms',
  'Cumulative Frequency',
];

export const QUESTIONS: WorksheetQuestion[] = [
  {
    id: 1,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Turning Point of a Parabola',
    track: 'Remedial Core',
    prompt: 'The graph of $y = x^2 - 6x + 5$ is a parabola. Find the coordinates of its turning point.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$(-3, 4)$' },
      { label: 'B', text: '$(1, 0)$' },
      { label: 'C', text: '$(0, 5)$' },
      { label: 'D', text: '$(3, -4)$' },
    ],
    correctOption: 'D',
    hint: 'Complete the square or use $x = -\\frac{b}{2a}$ to find the $x$-coordinate of the vertex, then substitute back to find $y$.',
    workedSolution: 'For $y = x^2 - 6x + 5$, $x = -\\frac{-6}{2(1)} = 3$. Substituting $x = 3$ gives $y = 3^2 - 6(3) + 5 = 9 - 18 + 5 = -4$. Turning point: $(3, -4)$.',
  },
  {
    id: 2,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Reciprocal Graphs',
    track: 'Remedial Core',
    prompt: 'Which point lies on the graph of $y = \\frac{12}{x}$?',
    diagram: 'none',
    options: [
      { label: 'A', text: '$(3, 5)$' },
      { label: 'B', text: '$(-3, 4)$' },
      { label: 'C', text: '$(-3, -4)$' },
      { label: 'D', text: '$(12, 12)$' },
    ],
    correctOption: 'C',
    hint: 'A point $(x, y)$ lies on $y = \\frac{12}{x}$ only if the product $x \\times y = 12$.',
    workedSolution: 'Check $x \\times y$ for each option: $(-3) \\times (-4) = 12$, so $(-3, -4)$ lies on $y = \\frac{12}{x}$.',
  },
  {
    id: 3,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Solving Quadratics Graphically',
    track: 'Remedial Core',
    prompt: 'The diagram shows the graph of $y = x^2 - 2x - 8$. Use the graph to solve the equation $x^2 - 2x - 8 = 0$.',
    diagram: 'q3_parabola_roots',
    options: [
      { label: 'A', text: '$x = -2$ or $x = 4$' },
      { label: 'B', text: '$x = 2$ or $x = -4$' },
      { label: 'C', text: '$x = -4$ only' },
      { label: 'D', text: '$x = 1$ or $x = -9$' },
    ],
    correctOption: 'A',
    hint: 'The solutions to $x^2 - 2x - 8 = 0$ are the $x$-coordinates where the curve crosses the $x$-axis ($y = 0$).',
    workedSolution: 'Reading the $x$-intercepts where $y = 0$ on the graph gives $x = -2$ and $x = 4$, matching $(x - 4)(x + 2) = 0$.',
  },
  {
    id: 4,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Simultaneous Equations by Graph',
    track: 'Remedial Core',
    prompt: 'The diagram shows the graphs of $y = x^2$ and $y = x + 6$. Use the graphs to solve the simultaneous equations $y = x^2$ and $y = x + 6$.',
    diagram: 'q4_simultaneous_graph',
    options: [
      { label: 'A', text: '$x = 2, y = 4$ and $x = -3, y = 9$' },
      { label: 'B', text: '$x = -2, y = 0$ and $x = 0, y = 6$' },
      { label: 'C', text: '$x = -2, y = 4$ only' },
      { label: 'D', text: '$x = -2, y = 4$ and $x = 3, y = 9$' },
    ],
    correctOption: 'D',
    hint: 'Find both points where the straight line intersects the parabola and read both $x$ and $y$ coordinates.',
    workedSolution: 'The line $y = x + 6$ intersects $y = x^2$ at $(-2, 4)$ and $(3, 9)$. Thus $x = -2, y = 4$ and $x = 3, y = 9$.',
  },
  {
    id: 5,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Simultaneous Equations Algebraically',
    track: 'Enrichment Extension',
    prompt: 'Solve the simultaneous equations $y = x^2$ and $y = 3x + 4$.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$(1, 1)$ and $(-4, 16)$' },
      { label: 'B', text: '$(1, 7)$ and $(-4, -8)$' },
      { label: 'C', text: '$(-1, 1)$ and $(4, 16)$' },
      { label: 'D', text: '$(-1, 1)$ only' },
    ],
    correctOption: 'C',
    hint: 'Set $x^2 = 3x + 4$, rearrange to $x^2 - 3x - 4 = 0$, factorise to find $x$, then calculate $y = x^2$.',
    workedSolution: '$x^2 - 3x - 4 = 0$ factorises to $(x - 4)(x + 1) = 0$, giving $x = -1$ ($y = 1$) and $x = 4$ ($y = 16$).',
  },
  {
    id: 6,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Exponential Curve Recognition',
    track: 'Remedial Core',
    prompt: 'The sketch shows a curve that passes through the points $(0, 1)$ and $(1, 3)$. Which could be the equation of the curve?',
    diagram: 'q6_exponential_sketch',
    options: [
      { label: 'A', text: '$y = x^2$' },
      { label: 'B', text: '$y = x^3$' },
      { label: 'C', text: '$y = \\frac{1}{x}$' },
      { label: 'D', text: '$y = 3^x$' },
    ],
    correctOption: 'D',
    hint: 'Test $x = 0$ in each equation: only an exponential function $a^x$ satisfies $y = 1$ when $x = 0$.',
    workedSolution: 'When $x = 0$, $3^0 = 1$, and when $x = 1$, $3^1 = 3$. The curve increases strictly above the $x$-axis, matching $y = 3^x$.',
  },
  {
    id: 7,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Cubic Table of Values',
    track: 'Remedial Core',
    prompt: 'Here is part of a table of values for $y = x^3 - 6x$. What is the integer value of $y$ when $x = -2$?',
    diagram: 'q7_value_table',
    options: [
      { label: 'A', text: '$4$' },
      { label: 'B', text: '$-20$' },
      { label: 'C', text: '$-4$' },
      { label: 'D', text: '$20$' },
    ],
    correctOption: 'A',
    hint: 'Watch the signs carefully: $(-2)^3 = -8$, and $-6 \\times (-2) = +12$.',
    workedSolution: 'At $x = -2$: $y = (-2)^3 - 6(-2) = -8 + 12 = 4$.',
  },
  {
    id: 8,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Gradient of a Curve via Tangent',
    track: 'Enrichment Extension',
    prompt: 'The diagram shows a curve and the tangent to the curve at the point $P(2, 5)$. Use the tangent line passing through $(1, 1)$ and $(3, 9)$ to find the gradient of the curve at $P$.',
    diagram: 'q8_tangent_gradient',
    options: [
      { label: 'A', text: '$2$' },
      { label: 'B', text: '$4$' },
      { label: 'C', text: '$5$' },
      { label: 'D', text: '$8$' },
    ],
    correctOption: 'B',
    hint: 'Gradient $= \\frac{y_2 - y_1}{x_2 - x_1}$ between the two marked points on the straight tangent line.',
    workedSolution: 'Using $(1, 1)$ and $(3, 9)$ on the tangent: gradient $= \\frac{9 - 1}{3 - 1} = \\frac{8}{2} = 4$.',
  },
  {
    id: 9,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Differentiation Rules',
    track: 'Remedial Core',
    prompt: '$y = 4x^2 + 7x - 9$. Find $\\frac{\\mathrm{d}y}{\\mathrm{d}x}$.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$8x + 7$' },
      { label: 'B', text: '$4x + 7$' },
      { label: 'C', text: '$8x^2 + 7$' },
      { label: 'D', text: '$8x - 9$' },
    ],
    correctOption: 'A',
    hint: 'Multiply each term by its power and reduce the power by $1$. The derivative of a constant ($-9$) is $0$.',
    workedSolution: '$\\frac{\\mathrm{d}}{\\mathrm{d}x}(4x^2) = 8x$, $\\frac{\\mathrm{d}}{\\mathrm{d}x}(7x) = 7$, and $\\frac{\\mathrm{d}}{\\mathrm{d}x}(-9) = 0$. Therefore $\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 8x + 7$.',
  },
  {
    id: 10,
    topic: 'Curved Graphs & Calculus',
    subtopic: 'Gradient Using Derivative',
    track: 'Enrichment Extension',
    prompt: '$y = x^2 - 8x + 3$. Use the derivative to find the gradient of the curve at the point where $x = 7$.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$-6$' },
      { label: 'B', text: '$14$' },
      { label: 'C', text: '$6$' },
      { label: 'D', text: '$22$' },
    ],
    correctOption: 'C',
    hint: 'First differentiate $y$ to get $\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2x - 8$, then substitute $x = 7$.',
    workedSolution: '$\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2x - 8$. At $x = 7$, gradient $= 2(7) - 8 = 14 - 8 = 6$.',
  },
  {
    id: 11,
    topic: 'Symmetry',
    subtopic: 'Lines of Symmetry in 2D',
    track: 'Remedial Core',
    prompt: 'Which of these capital letters has exactly two lines of symmetry?',
    diagram: 'q11_symmetry_letters',
    options: [
      { label: 'A', text: '$\\mathrm{T}$' },
      { label: 'B', text: '$\\mathrm{Z}$' },
      { label: 'C', text: '$\\mathrm{L}$' },
      { label: 'D', text: '$\\mathrm{I}$' },
    ],
    correctOption: 'D',
    hint: 'Check vertical and horizontal mirror folds for each letter shown in block form.',
    workedSolution: '$\\mathrm{T}$ has $1$ vertical line of symmetry; $\\mathrm{Z}$ and $\\mathrm{L}$ have $0$ lines of symmetry; block letter $\\mathrm{I}$ has $2$ lines of symmetry ($1$ vertical, $1$ horizontal).',
  },
  {
    id: 12,
    topic: 'Symmetry',
    subtopic: 'Order of Rotational Symmetry',
    track: 'Remedial Core',
    prompt: 'Write down the order of rotational symmetry of this $6$-blade geometric shape.',
    diagram: 'q12_rotational_pinwheel',
    options: [
      { label: 'A', text: '$0$' },
      { label: 'B', text: '$3$' },
      { label: 'C', text: '$6$' },
      { label: 'D', text: '$12$' },
    ],
    correctOption: 'C',
    hint: 'Count how many times the shape maps onto itself in one full $360^\\circ$ rotation about its centre.',
    workedSolution: 'Rotating by $60^\\circ$ maps each blade onto the next identical blade. $\\frac{360^\\circ}{60^\\circ} = 6$, so the order of rotational symmetry is $6$.',
  },
  {
    id: 13,
    topic: 'Symmetry',
    subtopic: 'Planes of Symmetry (Cuboid)',
    track: 'Remedial Core',
    prompt: 'A cuboid measures $4\\text{ cm}$ by $7\\text{ cm}$ by $11\\text{ cm}$. How many planes of symmetry does it have?',
    diagram: 'q13_cuboid',
    options: [
      { label: 'A', text: '$6$' },
      { label: 'B', text: '$3$' },
      { label: 'C', text: '$9$' },
      { label: 'D', text: '$2$' },
    ],
    correctOption: 'B',
    hint: 'Since all three edge lengths ($4\\text{ cm}$, $7\\text{ cm}$, $11\\text{ cm}$) are different, only cuts bisecting opposite pairs of faces work.',
    workedSolution: 'A cuboid with three distinct dimensions has $3$ planes of symmetry, each bisecting one pair of parallel faces.',
  },
  {
    id: 14,
    topic: 'Symmetry',
    subtopic: 'Planes of Symmetry (Square Prism)',
    track: 'Enrichment Extension',
    prompt: 'A cuboid has a square base of side $6\\text{ cm}$ and a height of $14\\text{ cm}$. How many planes of symmetry does it have?',
    diagram: 'q14_square_cuboid',
    options: [
      { label: 'A', text: '$5$' },
      { label: 'B', text: '$3$' },
      { label: 'C', text: '$4$' },
      { label: 'D', text: '$9$' },
    ],
    correctOption: 'A',
    hint: 'A square cross-section adds two diagonal vertical planes in addition to the $3$ orthogonal planes.',
    workedSolution: 'There are $4$ vertical planes ($2$ parallel to base sides $+ 2$ diagonals of the square) plus $1$ horizontal plane at mid-height $= 5$ planes of symmetry.',
  },
  {
    id: 15,
    topic: 'Symmetry',
    subtopic: '3D Rotational Symmetry',
    track: 'Enrichment Extension',
    prompt: 'A prism has a regular pentagon as its cross-section. Write down the order of rotational symmetry of the prism about the axis shown through the centres of the two pentagonal faces.',
    diagram: 'q15_pentagonal_prism',
    options: [
      { label: 'A', text: '$2$' },
      { label: 'B', text: '$10$' },
      { label: 'C', text: '$1$' },
      { label: 'D', text: '$5$' },
    ],
    correctOption: 'D',
    hint: 'The rotational symmetry about the central longitudinal axis matches the rotational symmetry of its regular pentagon cross-section.',
    workedSolution: 'A regular pentagon maps onto itself every $72^\\circ$ ($\\frac{360^\\circ}{5}$), so the pentagonal prism has rotational symmetry of order $5$ about this axis.',
  },
  {
    id: 16,
    topic: 'Circle Theorems',
    subtopic: 'Perpendicular Bisector of a Chord',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $AB$ is a chord of length $12\\text{ cm}$. $OM$ is perpendicular to $AB$ and $OM = 8\\text{ cm}$. Find the radius of the circle.',
    diagram: 'q16_chord_radius',
    options: [
      { label: 'A', text: '$10\\text{ cm}$' },
      { label: 'B', text: '$14\\text{ cm}$' },
      { label: 'C', text: '$6\\text{ cm}$' },
      { label: 'D', text: '$20\\text{ cm}$' },
    ],
    correctOption: 'A',
    hint: 'The perpendicular from the centre bisects the chord, so $AM = 6\\text{ cm}$. Apply Pythagoras to triangle $OMA$.',
    workedSolution: '$AM = \\frac{12}{2} = 6\\text{ cm}$. In right triangle $OMA$, $OA = \\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10\\text{ cm}$.',
  },
  {
    id: 17,
    topic: 'Circle Theorems',
    subtopic: 'Distance from Centre to Chord',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $AB$ is a chord of length $16\\text{ cm}$ and the radius $OA = 17\\text{ cm}$. $OM$ is perpendicular to $AB$. Calculate the length of $OM$.',
    diagram: 'q17_chord_distance',
    options: [
      { label: 'A', text: '$15\\text{ cm}$' },
      { label: 'B', text: '$9\\text{ cm}$' },
      { label: 'C', text: '$8\\text{ cm}$' },
      { label: 'D', text: '$19\\text{ cm}$' },
    ],
    correctOption: 'A',
    hint: 'Half of chord $AB$ is $AM = 8\\text{ cm}$. Use Pythagoras with hypotenuse $OA = 17\\text{ cm}$.',
    workedSolution: '$AM = \\frac{16}{2} = 8\\text{ cm}$. $OM = \\sqrt{17^2 - 8^2} = \\sqrt{289 - 64} = \\sqrt{225} = 15\\text{ cm}$.',
  },
  {
    id: 18,
    topic: 'Circle Theorems',
    subtopic: 'Equal Chords Property',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. The radius of the circle is $13\\text{ cm}$. The chords $AB$ and $CD$ are equal in length. The distance from $O$ to $AB$ is $5\\text{ cm}$. Find the length of $CD$.',
    diagram: 'q18_equal_chords',
    options: [
      { label: 'A', text: '$12\\text{ cm}$' },
      { label: 'B', text: '$24\\text{ cm}$' },
      { label: 'C', text: '$8\\text{ cm}$' },
      { label: 'D', text: '$18\\text{ cm}$' },
    ],
    correctOption: 'B',
    hint: 'Find half of $AB$ using Pythagoras (radius $13\\text{ cm}$, distance $5\\text{ cm}$), then double it. Equal chords have equal length.',
    workedSolution: 'Half of $AB = \\sqrt{13^2 - 5^2} = \\sqrt{169 - 25} = \\sqrt{144} = 12\\text{ cm}$. So $AB = 24\\text{ cm}$, and since $CD = AB$, $CD = 24\\text{ cm}$.',
  },
  {
    id: 19,
    topic: 'Circle Theorems',
    subtopic: 'Equidistant Chords & Radius',
    track: 'Enrichment Extension',
    prompt: '$O$ is the centre of the circle. The chords $AB$ and $CD$ are both $12\\text{ cm}$ from $O$, and $AB = 10\\text{ cm}$. Find the length of $CD$ and the radius of the circle.',
    diagram: 'q19_equidistant_chords',
    options: [
      { label: 'A', text: '$CD = 10\\text{ cm}$, radius $= 13\\text{ cm}$' },
      { label: 'B', text: '$CD = 10\\text{ cm}$, radius $= 17\\text{ cm}$' },
      { label: 'C', text: '$CD = 12\\text{ cm}$, radius $= 13\\text{ cm}$' },
      { label: 'D', text: '$CD = 5\\text{ cm}$, radius $= 13\\text{ cm}$' },
    ],
    correctOption: 'A',
    hint: 'Chords equidistant from the centre are equal in length. Use half of $AB$ ($5\\text{ cm}$) and distance $12\\text{ cm}$ for the radius.',
    workedSolution: 'Because both chords are $12\\text{ cm}$ from $O$, $CD = AB = 10\\text{ cm}$. Half-chord $= 5\\text{ cm}$, so radius $= \\sqrt{5^2 + 12^2} = \\sqrt{169} = 13\\text{ cm}$.',
  },
  {
    id: 20,
    topic: 'Circle Theorems',
    subtopic: 'Two Tangents from an External Point',
    track: 'Remedial Core',
    prompt: '$PA$ and $PB$ are tangents to the circle from the point $P$. $PA = (3x + 5)\\text{ cm}$ and $PB = 23\\text{ cm}$. Find the value of $x$.',
    diagram: 'q20_two_tangents',
    options: [
      { label: 'A', text: '$9$' },
      { label: 'B', text: '$6$' },
      { label: 'C', text: '$8$' },
      { label: 'D', text: '$18$' },
    ],
    correctOption: 'B',
    hint: 'Tangents from an external point to a circle are equal in length: $PA = PB$.',
    workedSolution: 'Set $3x + 5 = 23$. Subtract $5$: $3x = 18$. Divide by $3$: $x = 6$.',
  },
  {
    id: 21,
    topic: 'Circle Theorems',
    subtopic: 'Angle in a Semicircle',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $AB$ is a diameter and $C$ lies on the circle. $\\angle CAB = 28^\\circ$. Find $\\angle ABC$.',
    diagram: 'q21_semicircle_angle',
    options: [
      { label: 'A', text: '$28^\\circ$' },
      { label: 'B', text: '$90^\\circ$' },
      { label: 'C', text: '$152^\\circ$' },
      { label: 'D', text: '$62^\\circ$' },
    ],
    correctOption: 'D',
    hint: 'The angle subtended by a diameter at the circumference ($\\angle ACB$) is always $90^\\circ$.',
    workedSolution: '$\\angle ACB = 90^\\circ$ (angle in a semicircle). Thus $\\angle ABC = 180^\\circ - 90^\\circ - 28^\\circ = 62^\\circ$.',
  },
  {
    id: 22,
    topic: 'Circle Theorems',
    subtopic: 'Diameter & Right Triangle',
    track: 'Enrichment Extension',
    prompt: '$O$ is the centre of the circle. $AB$ is a diameter. $AC = 10\\text{ cm}$ and $BC = 24\\text{ cm}$. Find the radius of the circle.',
    diagram: 'q22_semicircle_sides',
    options: [
      { label: 'A', text: '$26\\text{ cm}$' },
      { label: 'B', text: '$17\\text{ cm}$' },
      { label: 'C', text: '$34\\text{ cm}$' },
      { label: 'D', text: '$13\\text{ cm}$' },
    ],
    correctOption: 'D',
    hint: '$\\angle ACB = 90^\\circ$, so find diameter $AB$ via Pythagoras, then divide by $2$ for the radius.',
    workedSolution: 'Diameter $AB = \\sqrt{10^2 + 24^2} = \\sqrt{100 + 576} = \\sqrt{676} = 26\\text{ cm}$. Radius $= \\frac{26}{2} = 13\\text{ cm}$.',
  },
  {
    id: 23,
    topic: 'Circle Theorems',
    subtopic: 'Angles in a Semicircle (Algebraic)',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $AB$ is a diameter. $\\angle CAB = 4x^\\circ$ and $\\angle CBA = 5x^\\circ$. Find the value of $x$.',
    diagram: 'q23_semicircle_algebra',
    options: [
      { label: 'A', text: '$20$' },
      { label: 'B', text: '$10$' },
      { label: 'C', text: '$40$' },
      { label: 'D', text: '$50$' },
    ],
    correctOption: 'B',
    hint: '$\\angle ACB = 90^\\circ$, so the remaining two acute angles in triangle $ABC$ add up to $90^\\circ$.',
    workedSolution: '$4x + 5x + 90 = 180$ gives $9x = 90$, therefore $x = 10$.',
  },
  {
    id: 24,
    topic: 'Circle Theorems',
    subtopic: 'Tangent Perpendicular to Radius',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $PT$ is a tangent to the circle at $T$. $OT = 7\\text{ cm}$ and $OP = 25\\text{ cm}$. Find the length of $PT$.',
    diagram: 'q24_tangent_radius',
    options: [
      { label: 'A', text: '$18\\text{ cm}$' },
      { label: 'B', text: '$24\\text{ cm}$' },
      { label: 'C', text: '$26\\text{ cm}$' },
      { label: 'D', text: '$32\\text{ cm}$' },
    ],
    correctOption: 'B',
    hint: 'A tangent is perpendicular to the radius at the point of contact, so $\\angle OTP = 90^\\circ$.',
    workedSolution: 'In right triangle $OTP$, $PT = \\sqrt{25^2 - 7^2} = \\sqrt{625 - 49} = \\sqrt{576} = 24\\text{ cm}$.',
  },
  {
    id: 25,
    topic: 'Circle Theorems',
    subtopic: 'Kite Formed by Tangents & Radii',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $PA$ and $PB$ are tangents to the circle at $A$ and $B$. $\\angle APB = 64^\\circ$. Find $\\angle AOB$.',
    diagram: 'q25_tangents_quad',
    options: [
      { label: 'A', text: '$116^\\circ$' },
      { label: 'B', text: '$64^\\circ$' },
      { label: 'C', text: '$128^\\circ$' },
      { label: 'D', text: '$58^\\circ$' },
    ],
    correctOption: 'A',
    hint: 'Angles $OAP$ and $OBP$ are both $90^\\circ$, so $\\angle APB$ and $\\angle AOB$ in quadrilateral $OAPB$ are supplementary.',
    workedSolution: '$\\angle AOB = 360^\\circ - 90^\\circ - 90^\\circ - 64^\\circ = 180^\\circ - 64^\\circ = 116^\\circ$.',
  },
  {
    id: 26,
    topic: 'Circle Theorems',
    subtopic: 'Angle at Centre vs Circumference',
    track: 'Remedial Core',
    prompt: '$O$ is the centre of the circle. $A$, $B$ and $C$ lie on the circle. $\\angle AOB = 148^\\circ$. Find $\\angle ACB$.',
    diagram: 'q26_angle_centre',
    options: [
      { label: 'A', text: '$148^\\circ$' },
      { label: 'B', text: '$74^\\circ$' },
      { label: 'C', text: '$296^\\circ$' },
      { label: 'D', text: '$106^\\circ$' },
    ],
    correctOption: 'B',
    hint: 'The angle at the centre is twice the angle at the circumference subtended by the same arc.',
    workedSolution: '$\\angle ACB = \\frac{148^\\circ}{2} = 74^\\circ$.',
  },
  {
    id: 27,
    topic: 'Circle Theorems',
    subtopic: 'Reflex Angle at Centre',
    track: 'Enrichment Extension',
    prompt: '$O$ is the centre of the circle. $A$, $B$ and $C$ lie on the circle. $\\angle ACB = 55^\\circ$. Find the value of the reflex angle $x$.',
    diagram: 'q27_reflex_centre',
    options: [
      { label: 'A', text: '$110^\\circ$' },
      { label: 'B', text: '$305^\\circ$' },
      { label: 'C', text: '$250^\\circ$' },
      { label: 'D', text: '$125^\\circ$' },
    ],
    correctOption: 'C',
    hint: 'First find the non-reflex angle $\\angle AOB = 2 \\times 55^\\circ$, then subtract from $360^\\circ$ to get reflex angle $x$.',
    workedSolution: '$\\angle AOB = 2 \\times 55^\\circ = 110^\\circ$. Reflex angle $x = 360^\\circ - 110^\\circ = 250^\\circ$.',
  },
  {
    id: 28,
    topic: 'Circle Theorems',
    subtopic: 'Angles in the Same Segment',
    track: 'Remedial Core',
    prompt: '$A$, $B$, $C$ and $D$ lie on the circle. $\\angle ACB = 53^\\circ$. Find the value of $y$.',
    diagram: 'q28_same_segment',
    options: [
      { label: 'A', text: '$53^\\circ$' },
      { label: 'B', text: '$106^\\circ$' },
      { label: 'C', text: '$127^\\circ$' },
      { label: 'D', text: '$37^\\circ$' },
    ],
    correctOption: 'A',
    hint: 'Angles subtended by the same chord $AB$ in the same segment are equal.',
    workedSolution: '$\\angle ADB$ ($y$) and $\\angle ACB$ stand on the same chord $AB$ in the same segment, so $y = 53^\\circ$.',
  },
  {
    id: 29,
    topic: 'Circle Theorems',
    subtopic: 'Intersecting Chords & Same Segment',
    track: 'Enrichment Extension',
    prompt: '$A$, $B$, $C$ and $D$ lie on the circle. The chords $AC$ and $BD$ intersect at $X$. $\\angle BAC = 38^\\circ$ and $\\angle ACD = 54^\\circ$. Find $\\angle CXD$.',
    diagram: 'q29_intersecting_chords',
    options: [
      { label: 'A', text: '$88^\\circ$' },
      { label: 'B', text: '$92^\\circ$' },
      { label: 'C', text: '$142^\\circ$' },
      { label: 'D', text: '$76^\\circ$' },
    ],
    correctOption: 'A',
    hint: 'Use angles in the same segment on chord $BC$ to find $\\angle BDC = \\angle BAC$, then sum angles in $\\triangle CXD$.',
    workedSolution: '$\\angle BDC = \\angle BAC = 38^\\circ$ (same segment on chord $BC$). In $\\triangle CXD$, $\\angle CXD = 180^\\circ - (38^\\circ + 54^\\circ) = 180^\\circ - 92^\\circ = 88^\\circ$.',
  },
  {
    id: 30,
    topic: 'Circle Theorems',
    subtopic: 'Cyclic Quadrilateral Opposite Angles',
    track: 'Remedial Core',
    prompt: '$ABCD$ is a cyclic quadrilateral. $\\angle DAB = 68^\\circ$ and $\\angle ABC = 104^\\circ$. Find $\\angle BCD$.',
    diagram: 'q30_cyclic_quad',
    options: [
      { label: 'A', text: '$68^\\circ$' },
      { label: 'B', text: '$112^\\circ$' },
      { label: 'C', text: '$76^\\circ$' },
      { label: 'D', text: '$104^\\circ$' },
    ],
    correctOption: 'B',
    hint: 'Opposite angles in a cyclic quadrilateral sum to $180^\\circ$. $\\angle BCD$ is opposite $\\angle DAB$.',
    workedSolution: '$\\angle DAB + \\angle BCD = 180^\\circ$, so $\\angle BCD = 180^\\circ - 68^\\circ = 112^\\circ$.',
  },
  {
    id: 31,
    topic: 'Circle Theorems',
    subtopic: 'Alternate Segment Theorem',
    track: 'Enrichment Extension',
    prompt: '$TA$ is a tangent to the circle at $A$. $A$, $B$ and $C$ lie on the circle. $\\angle BAT = 72^\\circ$. Find the value of $x$.',
    diagram: 'q31_alternate_segment',
    options: [
      { label: 'A', text: '$18^\\circ$' },
      { label: 'B', text: '$108^\\circ$' },
      { label: 'C', text: '$72^\\circ$' },
      { label: 'D', text: '$144^\\circ$' },
    ],
    correctOption: 'C',
    hint: 'By the alternate segment theorem, the angle between tangent $TA$ and chord $AB$ equals the angle subtended by $AB$ in the opposite segment.',
    workedSolution: 'By the alternate segment theorem, $x = \\angle BCA = \\angle BAT = 72^\\circ$.',
  },
  {
    id: 32,
    topic: 'Circle Theorems',
    subtopic: 'Alternate Segment & Triangle Sum',
    track: 'Enrichment Extension',
    prompt: '$SAT$ is a tangent to the circle at $A$. $A$, $B$ and $C$ lie on the circle. $\\angle TAC = 62^\\circ$ and $\\angle ACB = 51^\\circ$. Find $\\angle BAC$.',
    diagram: 'q32_alternate_segment_triangle',
    options: [
      { label: 'A', text: '$62^\\circ$' },
      { label: 'B', text: '$67^\\circ$' },
      { label: 'C', text: '$51^\\circ$' },
      { label: 'D', text: '$113^\\circ$' },
    ],
    correctOption: 'B',
    hint: 'Find $\\angle ABC$ using the alternate segment theorem with $\\angle TAC$, then use angle sum in $\\triangle ABC$.',
    workedSolution: 'By the alternate segment theorem, $\\angle ABC = \\angle TAC = 62^\\circ$. In $\\triangle ABC$, $\\angle BAC = 180^\\circ - (62^\\circ + 51^\\circ) = 67^\\circ$.',
  },
  {
    id: 33,
    topic: 'Histograms',
    subtopic: 'Reading Frequencies from Equal-Width Bars',
    track: 'Remedial Core',
    prompt: 'The histogram shows the heights of a group of students. How many students are taller than $160\\text{ cm}$?',
    diagram: 'q33_height_histogram',
    options: [
      { label: 'A', text: '$16$' },
      { label: 'B', text: '$17$' },
      { label: 'C', text: '$32$' },
      { label: 'D', text: '$49$' },
    ],
    correctOption: 'C',
    hint: 'Add the frequencies of all bars to the right of $160\\text{ cm}$: $160$–$170$, $170$–$180$, and $180$–$190$.',
    workedSolution: 'Students taller than $160\\text{ cm} = 16 + 9 + 7 = 32$ students.',
  },
  {
    id: 34,
    topic: 'Histograms',
    subtopic: 'Frequency Density Formula',
    track: 'Remedial Core',
    prompt: 'In a histogram, the class $15 < t \\le 35$ has a frequency of $60$. Calculate the frequency density of this class.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$20$' },
      { label: 'B', text: '$60$' },
      { label: 'C', text: '$3$' },
      { label: 'D', text: '$1200$' },
    ],
    correctOption: 'C',
    hint: 'Use $\\text{Frequency density} = \\frac{\\text{Frequency}}{\\text{Class width}}$. What is the class width of $15 < t \\le 35$?',
    workedSolution: 'Class width $= 35 - 15 = 20$. Frequency density $= \\frac{60}{20} = 3$.',
  },
  {
    id: 35,
    topic: 'Histograms',
    subtopic: 'Estimating Frequency from Area',
    track: 'Enrichment Extension',
    prompt: 'The histogram shows the times, $t$ minutes, that $100$ customers waited at a bank. Estimate the number of customers who waited between $12$ and $24$ minutes ($12 < t \\le 24$).',
    diagram: 'q35_fd_histogram',
    options: [
      { label: 'A', text: '$50$' },
      { label: 'B', text: '$38$' },
      { label: 'C', text: '$12$' },
      { label: 'D', text: '$70$' },
    ],
    correctOption: 'A',
    hint: '$\\text{Frequency} = \\text{class width} \\times \\text{frequency density}$. Split $12 < t \\le 24$ into $(12, 15]$, $(15, 20]$, and $(20, 24]$.',
    workedSolution: 'From $12$ to $15$: $3 \\times 4.0 = 12$. From $15$ to $20$: $5 \\times 6.0 = 30$. From $20$ to $24$: $4 \\times 2.0 = 8$. Total $= 12 + 30 + 8 = 50$ customers.',
  },
  {
    id: 36,
    topic: 'Cumulative Frequency',
    subtopic: 'Building Cumulative Frequency',
    track: 'Remedial Core',
    prompt: 'The table shows the masses of $60$ parcels. Find the cumulative frequency for $m \\le 70$.',
    diagram: 'q36_mass_table',
    options: [
      { label: 'A', text: '$21$' },
      { label: 'B', text: '$35$' },
      { label: 'C', text: '$53$' },
      { label: 'D', text: '$42$' },
    ],
    correctOption: 'D',
    hint: 'Add the frequencies for every class up to and including $60 < m \\le 70$.',
    workedSolution: 'Cumulative frequency for $m \\le 70$ is $7 + 14 + 21 = 42$.',
  },
  {
    id: 37,
    topic: 'Cumulative Frequency',
    subtopic: 'Percentage from Cumulative Table',
    track: 'Enrichment Extension',
    prompt: 'The cumulative frequency table shows the times, $t$ seconds, taken by $80$ students to solve a puzzle. What percentage of the students took more than $20$ seconds but no more than $40$ seconds?',
    diagram: 'q37_cf_table',
    options: [
      { label: 'A', text: '$44\\%$' },
      { label: 'B', text: '$55\\%$' },
      { label: 'C', text: '$85\\%$' },
      { label: 'D', text: '$35\\%$' },
    ],
    correctOption: 'B',
    hint: 'Subtract $\\text{CF}(t \\le 20)$ from $\\text{CF}(t \\le 40)$ to find the count in $20 < t \\le 40$, then compute $\\frac{\\text{count}}{80} \\times 100\\%$.',
    workedSolution: 'Number of students $= 68 - 24 = 44$. Percentage $= \\frac{44}{80} \\times 100\\% = 55\\%$.',
  },
  {
    id: 38,
    topic: 'Cumulative Frequency',
    subtopic: 'Reading Above a Threshold on an Ogive',
    track: 'Remedial Core',
    prompt: 'The cumulative frequency curve shows the marks of $100$ students in a test. Use the curve to estimate the number of students who scored more than $60$ marks.',
    diagram: 'q38_marks_ogive',
    options: [
      { label: 'A', text: '$75$' },
      { label: 'B', text: '$25$' },
      { label: 'C', text: '$40$' },
      { label: 'D', text: '$60$' },
    ],
    correctOption: 'B',
    hint: 'Read the cumulative frequency at $\\text{Mark} = 60$, then subtract from the total of $100$ students.',
    workedSolution: 'At $m = 60$, cumulative frequency $= 75$ students scored $\\le 60$. Therefore $100 - 75 = 25$ students scored more than $60$ marks.',
  },
  {
    id: 39,
    topic: 'Cumulative Frequency',
    subtopic: 'Pass Mark from Failure Percentage',
    track: 'Enrichment Extension',
    prompt: 'The cumulative frequency curve shows the marks of $100$ students in a test. The pass mark is set so that $25\\%$ of the students fail. Use the curve to estimate the pass mark.',
    diagram: 'q38_marks_ogive',
    options: [
      { label: 'A', text: '$25$' },
      { label: 'B', text: '$40$' },
      { label: 'C', text: '$30$' },
      { label: 'D', text: '$75$' },
    ],
    correctOption: 'C',
    hint: '$25\\%$ of $100$ students is $25$ students. Read across from $\\text{Cumulative frequency} = 25$ to the Mark axis.',
    workedSolution: '$25\\% \\times 100 = 25$ students. Reading horizontally from $\\text{CF} = 25$ to the curve gives $\\text{Mark} = 30$.',
  },
  {
    id: 40,
    topic: 'Cumulative Frequency',
    subtopic: 'Lower Quartile of Discrete Ordered Data',
    track: 'Remedial Core',
    prompt: 'Here are $11$ values in order: $4, 6, 9, 11, 14, 17, 19, 23, 26, 28, 31$. Find the lower quartile.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$11$' },
      { label: 'B', text: '$6$' },
      { label: 'C', text: '$9$' },
      { label: 'D', text: '$17$' },
    ],
    correctOption: 'C',
    hint: 'For $n = 11$ ordered values, the lower quartile is at position $\\frac{n + 1}{4} = 3$rd value.',
    workedSolution: 'Position of $Q_1 = \\frac{11 + 1}{4} = 3$rd value. Counting from the left ($4, 6, 9, \\dots$), the $3$rd value is $9$.',
  },
  {
    id: 41,
    topic: 'Cumulative Frequency',
    subtopic: 'Upper Quartile from Ogive',
    track: 'Remedial Core',
    prompt: 'The cumulative frequency curve shows the marks of $100$ students in a test. Use the curve to estimate the upper quartile.',
    diagram: 'q38_marks_ogive',
    options: [
      { label: 'A', text: '$50$' },
      { label: 'B', text: '$75$' },
      { label: 'C', text: '$45$' },
      { label: 'D', text: '$60$' },
    ],
    correctOption: 'D',
    hint: 'The upper quartile $Q_3$ is at $75\\%$ of $100$ students, which is $\\text{Cumulative frequency} = 75$.',
    workedSolution: '$75\\% \\times 100 = 75$. Reading across from $\\text{CF} = 75$ to the curve gives an upper quartile mark of $60$.',
  },
  {
    id: 42,
    topic: 'Cumulative Frequency',
    subtopic: 'Interquartile Range Calculation',
    track: 'Remedial Core',
    prompt: 'For a set of data, the median is $42$, the lower quartile is $31$ and the upper quartile is $58$. Find the interquartile range.',
    diagram: 'none',
    options: [
      { label: 'A', text: '$11$' },
      { label: 'B', text: '$16$' },
      { label: 'C', text: '$27$' },
      { label: 'D', text: '$89$' },
    ],
    correctOption: 'C',
    hint: '$\\text{IQR} = Q_3 - Q_1$. The median is not subtracted.',
    workedSolution: '$\\text{IQR} = Q_3 - Q_1 = 58 - 31 = 27$.',
  },
  {
    id: 43,
    topic: 'Cumulative Frequency',
    subtopic: 'IQR from Cumulative Frequency Curve',
    track: 'Enrichment Extension',
    prompt: 'The cumulative frequency curve shows the heights of $200$ plants. Use the curve to estimate the interquartile range of the heights.',
    diagram: 'q43_plants_ogive',
    options: [
      { label: 'A', text: '$100\\text{ cm}$' },
      { label: 'B', text: '$12\\text{ cm}$' },
      { label: 'C', text: '$24\\text{ cm}$' },
      { label: 'D', text: '$6\\text{ cm}$' },
    ],
    correctOption: 'B',
    hint: 'Find $Q_1$ at $\\text{CF} = 50$ ($25\\%$ of $200$) and $Q_3$ at $\\text{CF} = 150$ ($75\\%$ of $200$), then calculate $Q_3 - Q_1$.',
    workedSolution: 'At $\\text{CF} = 50$, $Q_1 = 18\\text{ cm}$. At $\\text{CF} = 150$, $Q_3 = 30\\text{ cm}$. Interquartile range $= 30 - 18 = 12\\text{ cm}$.',
  },
  {
    id: 44,
    topic: 'Cumulative Frequency',
    subtopic: 'Percentiles & Population Counts',
    track: 'Remedial Core',
    prompt: 'There are $250$ students in a year group. A student’s score is at the $72$nd percentile. Approximately how many students scored below this student?',
    diagram: 'none',
    options: [
      { label: 'A', text: '$70$' },
      { label: 'B', text: '$180$' },
      { label: 'C', text: '$144$' },
      { label: 'D', text: '$200$' },
    ],
    correctOption: 'B',
    hint: '$72$nd percentile means $72\\%$ of the $250$ students scored below this student.',
    workedSolution: '$72\\% \\times 250 = 0.72 \\times 250 = 180$ students.',
  },
  {
    id: 45,
    topic: 'Cumulative Frequency',
    subtopic: '90th Percentile from Ogive',
    track: 'Enrichment Extension',
    prompt: 'The cumulative frequency curve shows the heights of $200$ plants. Use the curve to estimate the $90$th percentile of the heights.',
    diagram: 'q43_plants_ogive',
    options: [
      { label: 'A', text: '$180\\text{ cm}$' },
      { label: 'B', text: '$45\\text{ cm}$' },
      { label: 'C', text: '$35\\text{ cm}$' },
      { label: 'D', text: '$30\\text{ cm}$' },
    ],
    correctOption: 'C',
    hint: '$90\\%$ of $200$ plants is $\\text{Cumulative frequency} = 180$. Read across from $180$ to the Height axis.',
    workedSolution: '$0.90 \\times 200 = 180$. Reading across from $\\text{CF} = 180$ on the vertical axis meets the curve at height $= 35\\text{ cm}$.',
  },
];

const OPTION_LABELS: OptionLetter[] = ['A', 'B', 'C', 'D'];

function getRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    let val = 0;
    do {
      globalThis.crypto.getRandomValues(buf);
      val = buf[0];
    } while (val >= limit);
    return val % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function buildRandomizedQuestions(): WorksheetQuestion[] {
  return shuffleArray(QUESTIONS).map((question) => {
    const taggedOptions = question.options.map((opt) => ({
      text: opt.text,
      isCorrect: opt.label === question.correctOption,
    }));
    const shuffledTagged = shuffleArray(taggedOptions);
    const options: QuestionOption[] = shuffledTagged.map((item, idx) => ({
      label: OPTION_LABELS[idx],
      text: item.text,
    }));
    const correctIndex = shuffledTagged.findIndex((item) => item.isCorrect);
    const correctOption = OPTION_LABELS[correctIndex >= 0 ? correctIndex : 0];

    return {
      ...question,
      options,
      correctOption,
    };
  });
}

