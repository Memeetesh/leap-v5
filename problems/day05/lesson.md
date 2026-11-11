## Prefix sums: precompute once, answer instantly
Adding up a range from scratch for every question is slow. Instead, build an array `p` where `p[i]` is the sum of the **first i** values:

```
a:  4  0  3  1  6
p:  0  4  4  7  8  14
```

Now the sum from pad l to pad r is just **`p[r] − p[l − 1]`**:

```
pads 1..3  → p[3] − p[0] = 7 − 0 = 7
pads 2..2  → p[2] − p[1] = 4 − 4 = 0
```

Building `p` takes n steps. Then every question is one subtraction.

### In code
```python
p = [0]
for x in a:
    p.append(p[-1] + x)
# answer for (l, r):  p[r] - p[l - 1]
```

### Watch out
Sums reach 10<sup>5</sup> × 10<sup>9</sup>, so use `long long` / `long`. Print all the answers at once (build one string), because printing 10<sup>5</sup> lines one by one is slow in Python and Java.
