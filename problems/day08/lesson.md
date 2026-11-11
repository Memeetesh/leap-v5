## Two pointers on a sorted array
Pairs don't care about order, so **sort** first. Then put one pointer at the lightest frog (`i`) and one at the heaviest (`j`).

- If `a[i] + a[j] ≤ k`: the lightest frog fits with **every** frog from i+1 to j, because they're all lighter than a[j]. That's `j − i` pairs at once. Move `i` right.
- Otherwise `a[j]` is too heavy for anyone left, so move `j` left.

```
sorted: 1 2 3 4 5,  k = 6
i=1, j=5: 1+5=6 ≤ 6 → +4 pairs, i→2
i=2, j=5: 2+5=7 > 6 → j→4
i=2, j=4: 2+4=6 ≤ 6 → +2 pairs, i→3
i=3, j=4: 3+4=7 > 6 → j→3, stop          total 6
```

Each step moves a pointer, so after sorting it's O(n).

### Watch out
The count can reach about 2 × 10<sup>10</sup>, so use `long long` / `long`.
