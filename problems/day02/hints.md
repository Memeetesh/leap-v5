Compare the first and last letters, then the second and second-to-last, and so on.
---
Use two indexes, `i` from the start and `j` from the end. Stop as soon as `w[i] != w[j]`.
---
```
for each word w:
    i = 0, j = len(w) - 1, ok = true
    while i < j:
        if w[i] != w[j]: ok = false; break
        i++, j--
    print YES if ok else NO
```
