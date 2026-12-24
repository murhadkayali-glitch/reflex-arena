// Reflex Arena: generate repeatable 20-second sprint cards.
import kotlin.random.Random
fun circuit(seed: Int): String {
    val rng = Random(seed)
    val keys = "DFJK"
    val traps = keys.toList().shuffled(rng)
    val result = StringBuilder()
    for (wave in 0..3) {
        val pattern = keys.toList() + traps[wave].lowercaseChar()
        var block: List<Char>
        do {
            block = pattern.shuffled(rng)
        } while (block.first().isLowerCase() || block.last().isLowerCase() ||
            (result.takeLast(1).toString() + block.joinToString("")).uppercase().zipWithNext().any { it.first == it.second })
        result.append(block.joinToString(""))
    }
    return result.toString()
}
fun checkCard(card: String) {
    check(card.length == 20)
    check(card.filter { it.isLowerCase() }.toSet().size == 4)
    check(card.uppercase().zipWithNext().none { it.first == it.second })
    card.chunked(5).forEach { wave ->
        check(wave.filter { it.isUpperCase() }.toSet() == "DFJK".toSet())
        check(wave.count { it.isLowerCase() } == 1)
    }
}
fun main() {
    val cards = (1..64).map { circuit(9000 + it) }
    cards.forEach(::checkCard)
    check(cards.distinct().size == 64)
    println("REFLEX 64 x 20 verified")
    cards.forEach { println(it) }
}