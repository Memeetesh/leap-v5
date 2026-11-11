## Binary search
In a **sorted** array you can find a position by halving the search range each time. That's about 17 steps for 10<sup>5</sup> numbers, instead of 10<sup>5</sup>.

"How many values are ≤ x?" is the position of the first value **greater** than x:

```
sorted: 1 1 3 4 5
x = 4:  ✓ ✓ ✓ ✓ ✗   → answer 4
x = 0:  ✗           → answer 0
```

Your language already has it:
- **Python**: `bisect_right(a, x)`
- **C++**: `upper_bound(a.begin(), a.end(), x) - a.begin()`
- **Java**: no exact built-in, so write the loop below

```java
int lo = 0, hi = n;            // answer is in [lo, hi]
while (lo < hi) {
    int mid = (lo + hi) / 2;
    if (a[mid] <= x) lo = mid + 1; else hi = mid;
}
// lo = how many values are <= x
```

### Watch out
Sort **once** before all the questions, not inside the loop.
