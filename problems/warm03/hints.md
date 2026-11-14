Keep a variable for the biggest value seen so far, and compare it with every element.
---
Start that variable at `a[0]`, not at 0: all the catches might be negative.
---
```
read n and the array a
best = a[0]
for each x in a:
    if x > best: best = x
print best
```
