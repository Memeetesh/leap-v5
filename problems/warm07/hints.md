Go through the word one character at a time and count the characters that are a, e, i, o or u.
---
In C++ compare with single quotes: `c == 'a'`. In Java use `s.charAt(i)` to get one character.
---
```
read s
count = 0
for each character c in s:
    if c is one of a, e, i, o, u: count = count + 1
print count
```
