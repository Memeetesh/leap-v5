Checking every frog to the right is O(n²). Can a frog answer the question for several frogs at once?
---
Keep a stack of positions still waiting for an answer. When frog i arrives, pop everyone shorter than it, and their answer is i.
---
```
ans = all -1, stack = empty
for i in 1..n:
    while stack not empty and h[top] < h[i]:
        ans[top] = i; pop
    push i
print ans
```
