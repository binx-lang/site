/**
 * Playground examples: real programs from the compiler repository, checked by its test suite.
 * `native`: milliseconds the same program takes built natively (`binx build`, MacBook with
 * Apple Silicon, best of 7 runs), shown next to the time the browser's interpreter took.
 */
export const EXAMPLES = [
  { id: "hello", title: "Hello, world", file: "compiler/examples/hello.bx", group: "Language" },
  { id: "tour", title: "A tour of the language", file: "compiler/examples/tour.bx", group: "Language" },
  { id: "users", title: "Types, lists and optionals", file: "compiler/examples/users.bx", group: "Language" },
  { id: "strings", title: "Strings", file: "compiler/examples/strings.bx", group: "Language" },
  { id: "operators", title: "Operators: +=, ++ and friends", file: "compiler/examples/operators.bx", group: "Language" },
  { id: "processes", title: "Processes and channels", file: "compiler/examples/processes.bx", group: "Language" },
  { id: "crash", title: "Crash isolation", file: "compiler/examples/crash.bx", group: "Language" },
  { id: "overflow", title: "Overflow is an error", file: "compiler/examples/overflow.bx", group: "Language" },
  { id: "json", title: "JSON encoding", file: "compiler/examples/json.bx", group: "Language" },
  { id: "json-decode", title: "JSON decoding", file: "compiler/examples/json_decode.bx", group: "Language" },
  { id: "floats", title: "Float numbers", file: "compiler/examples/floats.bx", group: "Language" },
  { id: "decimal", title: "Decimal: exact money math", file: "compiler/examples/decimal.bx", group: "Language" },
  { id: "maps", title: "Maps: keys to values", file: "compiler/examples/maps.bx", group: "Language" },
  { id: "pi-digits", title: "500 digits of pi", file: "compiler/examples/math/pi_digits.bx", group: "Math", native: 6.3 },
  { id: "mandelbrot", title: "The Mandelbrot set", file: "compiler/examples/math/mandelbrot.bx", group: "Math", native: 3.5 },
  { id: "solar-system", title: "A year on each planet (gravity)", file: "compiler/examples/math/solar_system.bx", group: "Math", native: 11 },
  { id: "primes", title: "Primes below 3 million", file: "compiler/examples/math/primes.bx", group: "Math", native: 13.2 },
  { id: "collatz", title: "Collatz: the longest chain", file: "compiler/examples/math/collatz.bx", group: "Math", native: 22.6 },
  { id: "amicable", title: "Perfect and amicable numbers", file: "compiler/examples/math/amicable.bx", group: "Math", native: 4.3 },
  { id: "math-module", title: "Trigonometry and distances (math)", file: "compiler/examples/math_module.bx", group: "Math", native: 6.1 },
  { id: "dna-basics", title: "DNA basics", file: "compiler/examples/science/dna_basics.bx", group: "Science" },
  { id: "dna-kmers", title: "Sequencing QC: k-mers", file: "compiler/examples/science/dna_kmers.bx", group: "Science" },
  { id: "dna-align", title: "Sequence alignment", file: "compiler/examples/science/dna_align.bx", group: "Science" },
  { id: "epidemic", title: "Epidemic model (SIR)", file: "compiler/examples/science/epidemic.bx", group: "Science" },
  { id: "monte-carlo-pi", title: "Monte Carlo: estimating pi", file: "compiler/examples/science/monte_carlo_pi.bx", group: "Science" },
  { id: "game-of-life", title: "Game of Life", file: "compiler/examples/science/game_of_life.bx", group: "Science" },
] as const;

export type ExampleId = (typeof EXAMPLES)[number]["id"];
