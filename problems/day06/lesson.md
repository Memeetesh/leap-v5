## Grouping with a "signature"
Two words are anagrams when they have the same letters. A neat trick is to give every word a **signature**: its letters sorted.

```
leap → aelp
pale → aelp
peal → aelp
frog → fgor
gorf → fgor
```

Anagrams get the same signature, so count how many words share each one, using a hash map from signature to count.

If a group has **v** words, it contributes **v × (v − 1) / 2** pairs (every word paired with every other one).

```
aelp: 3 words → 3 pairs
fgor: 2 words → 1 pair      total 4
```

### In code
```python
from collections import Counter
groups = Counter("".join(sorted(w)) for w in words)
answer = sum(v * (v - 1) // 2 for v in groups.values())
```

### Watch out
With 10<sup>5</sup> identical names the answer is about 5 × 10<sup>9</sup>, too big for an `int`.
