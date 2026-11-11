## Two pointers on a string
A word is a **palindrome** if it reads the same backwards. You can check it with two fingers:

```
r a c e c a r
↑           ↑   r = r ✓
  ↑       ↑     a = a ✓
    ↑   ↑       c = c ✓   → YES
```

Put one pointer at the start and one at the end, compare, and move both inward. If any pair differs, it's not a palindrome. This takes about n/2 comparisons.

### In code
```python
i, j = 0, len(w) - 1
ok = True
while i < j:
    if w[i] != w[j]:
        ok = False
        break
    i += 1; j -= 1
```

In Python, `w == w[::-1]` does the same in one line.

### Watch out
There can be 10<sup>5</sup> words. Read all the input at once so it stays fast.
