/**
 * Playground examples: real programs from the binx repository, checked by its test suite.
 * `native`: milliseconds the same program takes built natively (`binx build`, MacBook with
 * Apple Silicon, best of 7 runs), shown next to the time the browser's interpreter took.
 */
export const EXAMPLES = [
  { id: "hello", title: "Hello, world", file: "examples/hello.bx", group: "Language" },
  { id: "tour", title: "A tour of the language", file: "examples/tour.bx", group: "Language" },
  { id: "users", title: "Types, lists and optionals", file: "examples/users.bx", group: "Language" },
  { id: "strings", title: "Strings", file: "examples/strings.bx", group: "Language" },
  { id: "operators", title: "Operators: +=, ++ and friends", file: "examples/operators.bx", group: "Language" },
  { id: "processes", title: "Processes and channels", file: "examples/processes.bx", group: "Language" },
  { id: "process_handles", title: "Waiting for a process", file: "examples/process_handles.bx", group: "Language" },
  { id: "supervisors", title: "Supervisors", file: "examples/supervisors.bx", group: "Language" },
  { id: "stopping", title: "Stopping and linking processes", file: "examples/stopping.bx", group: "Language" },
  { id: "timeouts", title: "Time limits", file: "examples/timeouts.bx", group: "Language" },
  { id: "names", title: "Names: find a service after a restart", file: "examples/names.bx", group: "Language" },
  { id: "backpressure", title: "Channels with a size", file: "examples/backpressure.bx", group: "Language" },
  { id: "failures", title: "Failure kinds: NotFound, Invalid, ...", file: "examples/failures.bx", group: "Language" },
  { id: "catch", title: "catch: handle failures where you choose", file: "examples/catch.bx", group: "Language" },
  { id: "crash", title: "Crash isolation", file: "examples/crash.bx", group: "Language" },
  { id: "overflow", title: "Overflow is an error", file: "examples/overflow.bx", group: "Language" },
  { id: "json", title: "JSON encoding", file: "examples/json.bx", group: "Language" },
  { id: "json-decode", title: "JSON decoding", file: "examples/json_decode.bx", group: "Language" },
  { id: "floats", title: "Float numbers", file: "examples/floats.bx", group: "Language" },
  { id: "decimal", title: "Decimal: exact money math", file: "examples/decimal.bx", group: "Language" },
  { id: "decimal-loops", title: "Decimal in loops: invoices with Quebec tax", file: "examples/decimal_loops.bx", group: "Language" },
  { id: "maps", title: "Maps: keys to values", file: "examples/maps.bx", group: "Language" },
  { id: "bytes", title: "Bytes: data that isn't text", file: "examples/bytes.bx", group: "Language" },
  { id: "records", title: "Fixed-size records, read in place", file: "examples/record_views.bx", group: "Language" },
  { id: "enums", title: "Enums with data", file: "examples/enums.bx", group: "Language" },
  { id: "results", title: "Errors: T!, ? and error()", file: "examples/results.bx", group: "Language" },
  { id: "filled", title: "List.filled: a list in one step", file: "examples/filled.bx", group: "Language" },
  { id: "pi-digits", title: "500 digits of pi", file: "examples/math/pi_digits.bx", group: "Math", native: 6.3 },
  { id: "mandelbrot", title: "The Mandelbrot set", file: "examples/math/mandelbrot.bx", group: "Math", native: 3.5 },
  { id: "solar-system", title: "A year on each planet (gravity)", file: "examples/math/solar_system.bx", group: "Math", native: 11 },
  { id: "primes", title: "Primes below 3 million", file: "examples/math/primes.bx", group: "Math", native: 13.2 },
  { id: "collatz", title: "Collatz: the longest chain", file: "examples/math/collatz.bx", group: "Math", native: 22.6 },
  { id: "amicable", title: "Perfect and amicable numbers", file: "examples/math/amicable.bx", group: "Math", native: 4.3 },
  { id: "math-module", title: "Trigonometry and distances (math)", file: "examples/math_module.bx", group: "Math", native: 6.1 },
  { id: "dna-basics", title: "DNA basics", file: "examples/science/dna_basics.bx", group: "Science" },
  { id: "dna-kmers", title: "Sequencing QC: k-mers", file: "examples/science/dna_kmers.bx", group: "Science" },
  { id: "dna-align", title: "Sequence alignment", file: "examples/science/dna_align.bx", group: "Science" },
  { id: "epidemic", title: "Epidemic model (SIR)", file: "examples/science/epidemic.bx", group: "Science" },
  { id: "monte-carlo-pi", title: "Monte Carlo: estimating pi", file: "examples/science/monte_carlo_pi.bx", group: "Science" },
  { id: "game-of-life", title: "Game of Life", file: "examples/science/game_of_life.bx", group: "Science" },
] as const;

export type ExampleId = (typeof EXAMPLES)[number]["id"];
