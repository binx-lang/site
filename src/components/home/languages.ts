// The same small `greet` in other languages, shown beside BinX's on the
// home page ("You already know it."). Each is written as that language's
// own developers would write it.

export const OTHER_LANGUAGES: { id: string; label: string; file: string; lang: string; code: string }[] = [
  {
    "id": "php",
    "label": "PHP",
    "file": "greet.php",
    "lang": "php",
    "code": "<?php\n\nclass User\n{\n    public function __construct(\n        public ?string $nickname,\n        public int $visits,\n    ) {}\n}\n\nfunction greet(User $user): string\n{\n    $name = $user->nickname ?? 'friend';\n\n    if ($user->visits > 10) {\n        return \"Welcome back, {$name}!\";\n    }\n\n    return \"Hello, {$name}.\";\n}"
  },
  {
    "id": "python",
    "label": "Python",
    "file": "greet.py",
    "lang": "python",
    "code": "from dataclasses import dataclass\n\n\n@dataclass\nclass User:\n    nickname: str | None\n    visits: int\n\n\ndef greet(user: User) -> str:\n    name = user.nickname or \"friend\"\n\n    if user.visits > 10:\n        return f\"Welcome back, {name}!\"\n\n    return f\"Hello, {name}.\""
  },
  {
    "id": "ruby",
    "label": "Ruby",
    "file": "greet.rb",
    "lang": "ruby",
    "code": "User = Struct.new(:nickname, :visits)\n\ndef greet(user)\n  name = user.nickname || \"friend\"\n\n  if user.visits > 10\n    return \"Welcome back, #{name}!\"\n  end\n\n  \"Hello, #{name}.\"\nend"
  },
  {
    "id": "javascript",
    "label": "JavaScript",
    "file": "greet.js",
    "lang": "javascript",
    "code": "function greet(user) {\n  const name = user.nickname ?? \"friend\";\n\n  if (user.visits > 10) {\n    return `Welcome back, ${name}!`;\n  }\n\n  return `Hello, ${name}.`;\n}"
  },
  {
    "id": "typescript",
    "label": "TypeScript",
    "file": "greet.ts",
    "lang": "typescript",
    "code": "type User = {\n  nickname?: string;\n  visits: number;\n};\n\nfunction greet(user: User): string {\n  const name = user.nickname ?? \"friend\";\n\n  if (user.visits > 10) {\n    return `Welcome back, ${name}!`;\n  }\n\n  return `Hello, ${name}.`;\n}"
  },
  {
    "id": "go",
    "label": "Go",
    "file": "greet.go",
    "lang": "go",
    "code": "package users\n\nimport \"fmt\"\n\ntype User struct {\n\tNickname *string\n\tVisits   int\n}\n\nfunc Greet(user User) string {\n\tname := \"friend\"\n\tif user.Nickname != nil {\n\t\tname = *user.Nickname\n\t}\n\n\tif user.Visits > 10 {\n\t\treturn fmt.Sprintf(\"Welcome back, %s!\", name)\n\t}\n\n\treturn fmt.Sprintf(\"Hello, %s.\", name)\n}"
  },
  {
    "id": "rust",
    "label": "Rust",
    "file": "greet.rs",
    "lang": "rust",
    "code": "struct User {\n    nickname: Option<String>,\n    visits: u32,\n}\n\nfn greet(user: &User) -> String {\n    let name = user.nickname.as_deref().unwrap_or(\"friend\");\n\n    if user.visits > 10 {\n        return format!(\"Welcome back, {name}!\");\n    }\n\n    format!(\"Hello, {name}.\")\n}"
  },
  {
    "id": "java",
    "label": "Java",
    "file": "Greeter.java",
    "lang": "java",
    "code": "import java.util.Objects;\n\nrecord User(String nickname, int visits) {}\n\nclass Greeter {\n    static String greet(User user) {\n        var name = Objects.requireNonNullElse(user.nickname(), \"friend\");\n\n        if (user.visits() > 10) {\n            return \"Welcome back, \" + name + \"!\";\n        }\n\n        return \"Hello, \" + name + \".\";\n    }\n}"
  },
  {
    "id": "csharp",
    "label": "C#",
    "file": "Greeter.cs",
    "lang": "csharp",
    "code": "public record User(string? Nickname, int Visits);\n\npublic static class Greeter\n{\n    public static string Greet(User user)\n    {\n        var name = user.Nickname ?? \"friend\";\n\n        if (user.Visits > 10)\n        {\n            return $\"Welcome back, {name}!\";\n        }\n\n        return $\"Hello, {name}.\";\n    }\n}"
  },
  {
    "id": "kotlin",
    "label": "Kotlin",
    "file": "Greet.kt",
    "lang": "kotlin",
    "code": "data class User(val nickname: String?, val visits: Int)\n\nfun greet(user: User): String {\n    val name = user.nickname ?: \"friend\"\n\n    if (user.visits > 10) {\n        return \"Welcome back, $name!\"\n    }\n\n    return \"Hello, $name.\"\n}"
  },
  {
    "id": "swift",
    "label": "Swift",
    "file": "Greet.swift",
    "lang": "swift",
    "code": "struct User {\n    let nickname: String?\n    let visits: Int\n}\n\nfunc greet(_ user: User) -> String {\n    let name = user.nickname ?? \"friend\"\n\n    if user.visits > 10 {\n        return \"Welcome back, \\(name)!\"\n    }\n\n    return \"Hello, \\(name).\"\n}"
  },
  {
    "id": "elixir",
    "label": "Elixir",
    "file": "greeter.ex",
    "lang": "elixir",
    "code": "defmodule User do\n  defstruct [:nickname, visits: 0]\nend\n\ndefmodule Greeter do\n  def greet(%User{nickname: nickname, visits: visits}) do\n    name = nickname || \"friend\"\n\n    if visits > 10 do\n      \"Welcome back, #{name}!\"\n    else\n      \"Hello, #{name}.\"\n    end\n  end\nend"
  }
];
