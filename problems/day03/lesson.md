## Hash maps: remember what you've seen
Checking every pair takes n² steps. For n = 2 × 10<sup>5</sup> that's 4 × 10<sup>10</sup>, which is far too slow.

The trick: walk through the numbers once. For each number `x`, ask *"how many earlier numbers equal k − x?"* Those are exactly the partners that make the sum k.

A **hash map** (`dict` in Python, `unordered_map` in C++, `HashMap` in Java) answers "how many times have I seen this value?" instantly.

```
k = 6,  numbers: 1 5 3 3
x=1  need 5, seen {}            → +0,  seen {1:1}
x=5  need 1, seen {1:1}         → +1,  seen {1:1, 5:1}
x=3  need 3, seen {1,5}         → +0,  seen {…, 3:1}
x=3  need 3, seen {…, 3:1}      → +1   total 2
```

### In code
```python
seen, pairs = {}, 0
for x in a:
    pairs += seen.get(k - x, 0)
    seen[x] = seen.get(x, 0) + 1
```

### Watch out
The answer can be about 2 × 10<sup>10</sup>, so count it in a `long long` / `long`.
