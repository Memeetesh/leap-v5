## The monotonic stack
For each frog we want the nearest taller frog to the right. Walk left to right and keep a stack of frogs **still waiting** for their answer.

When a new frog arrives, it answers every waiting frog that is **shorter** than it. Pop those and record the new frog's position. Then the new frog starts waiting too.

```
heights: 3 1 4 1 5 2
i=1 (3): waiting [1]
i=2 (1): waiting [1,2]
i=3 (4): answers 2 and 1 → ans[2]=3, ans[1]=3; waiting [3]
i=4 (1): waiting [3,4]
i=5 (5): answers 4 and 3 → ans[4]=5, ans[3]=5; waiting [5]
i=6 (2): waiting [5,6]   → still waiting = -1
```

The waiting frogs always go from tall to short, which is why it's called **monotonic**. Each frog is pushed and popped once, so it's O(n).

### Watch out
"Strictly taller": an equal-height frog does **not** answer, so pop only while `h[top] < h[i]`.
