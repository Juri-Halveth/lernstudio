// Two separate resource stores, one pure state transition.
// Teaching implementation; not a wallet or persistent ledger.
import kotlin.system.exitProcess

data class State(val a: ULong, val b: ULong)
data class Outcome(val accepted: Boolean, val state: State)

fun transfer(state: State, amount: ULong): Outcome {
    // MAX - b fits ULong. Test capacity before calculating b + amount.
    if (amount > state.a || amount > ULong.MAX_VALUE - state.b) {
        return Outcome(false, state)
    }
    return Outcome(true, State(state.a - amount, state.b + amount))
}

fun parseUInt64(text: String): ULong? {
    if (text.isEmpty() || text.length > 20) return null
    if (text.length > 1 && text[0] == '0') return null
    if (text.any { it !in '0'..'9' }) return null
    return text.toULongOrNull()
}

fun invalidInput(): Nothing {
    println("INVALID_INPUT")
    exitProcess(2)
}

fun main(args: Array<String>) {
    if (args.size != 3) invalidInput()
    val a = parseUInt64(args[0]) ?: invalidInput()
    val b = parseUInt64(args[1]) ?: invalidInput()
    val amount = parseUInt64(args[2]) ?: invalidInput()
    val result = transfer(State(a, b), amount)
    val status = if (result.accepted) "ACCEPTED" else "REJECTED"
    println("$status ${result.state.a} ${result.state.b}")
}
