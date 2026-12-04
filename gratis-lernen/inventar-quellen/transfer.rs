//! Two separate resource stores, one pure state transition.
//! Teaching implementation; not a wallet or persistent ledger.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct State {
    a: u64,
    b: u64,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Outcome {
    accepted: bool,
    state: State,
}

fn transfer(state: State, amount: u64) -> Outcome {
    // MAX - b fits u64. Test capacity before calculating b + amount.
    if amount > state.a || amount > u64::MAX - state.b {
        return Outcome { accepted: false, state };
    }
    Outcome {
        accepted: true,
        state: State { a: state.a - amount, b: state.b + amount },
    }
}

fn parse_u64(text: &str) -> Option<u64> {
    let bytes = text.as_bytes();
    if bytes.is_empty() || bytes.len() > 20 {
        return None;
    }
    if bytes.len() > 1 && bytes[0] == b'0' {
        return None;
    }
    if !bytes.iter().all(|byte| byte.is_ascii_digit()) {
        return None;
    }
    text.parse::<u64>().ok()
}

fn invalid_input() -> ! {
    println!("INVALID_INPUT");
    std::process::exit(2);
}

fn main() {
    let args: Vec<_> = std::env::args_os().skip(1).collect();
    if args.len() != 3 {
        invalid_input();
    }
    let values: Option<Vec<u64>> = args.iter()
        .map(|arg| arg.to_str().and_then(parse_u64))
        .collect();
    let values = values.unwrap_or_else(|| invalid_input());
    let result = transfer(State { a: values[0], b: values[1] }, values[2]);
    let status = if result.accepted { "ACCEPTED" } else { "REJECTED" };
    println!("{} {} {}", status, result.state.a, result.state.b);
}
