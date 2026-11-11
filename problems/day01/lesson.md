## One walk through an array
Many problems only need you to look at every element **once** and remember a few things as you go.

Here you remember two things:
- a **running total**, where you add each value
- the **best so far**, the biggest value and where it was

```
pads:   3   7   2   7   1
total:  3  10  12  19  20
best:   3   7   7   7   7   (at position 2)
```

Notice the second 7 doesn't replace the first. Only a value that is **strictly bigger** moves the best, so ties keep the first position.

### In code
```python
total, best, pos = 0, -1, 0
for i, x in enumerate(a, 1):
    total += x
    if x > best:
        best, pos = x, i
```

### Watch out
The total can reach 2 × 10<sup>5</sup> × 10<sup>9</sup> = 2 × 10<sup>14</sup>. Use `long long` / `long`.
