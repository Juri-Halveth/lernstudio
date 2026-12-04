export const rustCargoToml = `[package]
name = "rust-werkstatt"
version = "0.1.0"
edition = "2024"
`;

const variants = [
  ["HALLO", "MOND"],
  ["immutable", "mut", "shadowing"],
  ["u8-255", "u8-256", "u16-255", "u16-256"]
];

export function rustVariants(lesson) {
  if (!Number.isInteger(lesson) || lesson < 1 || lesson > variants.length)
    throw new RangeError("Unknown Rust lesson: " + lesson);
  return [...variants[lesson - 1]];
}

// stdout is the program output for cargo run. Compiler diagnostics are a separate channel.
export function rustCase(lesson, variant) {
  if (!rustVariants(lesson).includes(variant))
    throw new RangeError("Unknown variant for Rust lesson " + lesson + ": " + variant);

  if (lesson === 1) {
    const source = `fn main() {
    println!("${variant}");
}
`;
    return { lesson, variant, source, stdout: variant + "\n", diagnostic: null };
  }

  if (lesson === 2) {
    const first = variant === "mut" ? "let mut count = 1;" : "let count = 1;";
    const next = variant === "shadowing" ? "let count = count + 1;" : "count = count + 1;";
    const source = `fn main() {
    ${first}
    ${next}
    println!("{count}");
}
`;
    const diagnostic = variant === "immutable" ? "E0384" : null;
    return { lesson, variant, source, stdout: diagnostic ? "" : "2\n", diagnostic };
  }

  const [type, value] = variant.split("-");
  const source = `fn main() {
    let samples: ${type} = ${value};
    println!("{samples}");
}
`;
  const diagnostic = variant === "u8-256" ? "overflowing_literals" : null;
  return { lesson, variant, source, stdout: diagnostic ? "" : value + "\n", diagnostic };
}
