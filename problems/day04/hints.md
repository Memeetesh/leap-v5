You can't know whether a letter is lonely until you've seen the whole song. So count first, then decide.
---
Use 26 counters. First pass: count. Second pass: return the first letter with count 1.
---
```
for each song s:
    cnt[26] = all zeros
    for c in s: cnt[c]++
    answer = -1
    for c in s: if cnt[c] == 1: answer = c; break
    print answer
```
