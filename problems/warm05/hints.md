Start a counter at 0. Look at every reed, and add 1 when it is taller than k.
---
Use `>` and not `>=`: a reed that is exactly k tall does not hide the frog.
---
```
read n, k and the heights h
count = 0
for each x in h:
    if x > k: count = count + 1
print count
```
