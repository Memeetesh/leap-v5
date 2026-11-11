## Stacks: last in, first out
A **stack** is a pile: you only add to the top and remove from the top. That is exactly how brackets nest. The most recent unclosed bracket must be closed first.

- Opening `( [ {` → **push** it.
- Closing `) ] }` → the top must be its partner. **Pop** it, or fail if it doesn't match or the stack is empty.
- At the end the stack must be **empty**.

```
{ [ ( ) ] }
push {   stack: {
push [   stack: { [
push (   stack: { [ (
)  pops (   stack: { [
]  pops [   stack: {
}  pops {   stack: (empty) → YES
```

In Python a list is a stack (`append` / `pop`), in C++ use `vector` or `stack`, in Java `ArrayDeque`.

### Watch out
Deep nesting (10<sup>6</sup> levels) will crash a **recursive** solution. A loop with a stack is safe.
