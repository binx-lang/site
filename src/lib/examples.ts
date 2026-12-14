/** Playground examples: real programs from the repository's `examples/` folder. */
export const EXAMPLES = [
  { id: "hello", title: "Hello, world", file: "compiler/examples/hello.bx" },
  { id: "tour", title: "A tour of the language", file: "compiler/examples/tour.bx" },
  { id: "users", title: "Types, lists and optionals", file: "compiler/examples/users.bx" },
  { id: "strings", title: "Strings", file: "compiler/examples/strings.bx" },
  { id: "operators", title: "Operators: +=, ++ and friends", file: "compiler/examples/operators.bx" },
  { id: "processes", title: "Processes and channels", file: "compiler/examples/processes.bx" },
  { id: "crash", title: "Crash isolation", file: "compiler/examples/crash.bx" },
  { id: "overflow", title: "Overflow is an error", file: "compiler/examples/overflow.bx" },
  { id: "json", title: "JSON encoding", file: "compiler/examples/json.bx" },
  { id: "json-decode", title: "JSON decoding", file: "compiler/examples/json_decode.bx" },
] as const;

export type ExampleId = (typeof EXAMPLES)[number]["id"];
