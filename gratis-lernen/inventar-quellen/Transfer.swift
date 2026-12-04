// Two separate resource stores, one pure state transition.
// Teaching implementation; not a wallet or persistent ledger.
import Foundation

struct State {
    let a: UInt64
    let b: UInt64
}

struct Outcome {
    let accepted: Bool
    let state: State
}

func transfer(_ state: State, amount: UInt64) -> Outcome {
    // MAX - b fits UInt64. Test capacity before calculating b + amount.
    if amount > state.a || amount > UInt64.max - state.b {
        return Outcome(accepted: false, state: state)
    }
    return Outcome(
        accepted: true,
        state: State(a: state.a - amount, b: state.b + amount)
    )
}

func parseUInt64(_ text: String) -> UInt64? {
    let bytes = Array(text.utf8)
    guard !bytes.isEmpty, bytes.count <= 20 else { return nil }
    guard bytes.count == 1 || bytes[0] != 48 else { return nil }
    guard bytes.allSatisfy({ $0 >= 48 && $0 <= 57 }) else { return nil }
    return UInt64(text, radix: 10)
}

func invalidInput() -> Never {
    print("INVALID_INPUT")
    exit(2)
}

let args = Array(CommandLine.arguments.dropFirst())
guard args.count == 3 else { invalidInput() }
guard let a = parseUInt64(args[0]),
      let b = parseUInt64(args[1]),
      let amount = parseUInt64(args[2]) else { invalidInput() }
let result = transfer(State(a: a, b: b), amount: amount)
let status = result.accepted ? "ACCEPTED" : "REJECTED"
print("\(status) \(result.state.a) \(result.state.b)")
