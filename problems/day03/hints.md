For each number x, the partner it needs is k − x. Can you count how many partners appeared **before** it?
---
Keep a hash map from value to how many times you've seen it. Add `count[k − x]` to the answer, then record x.
---
```
count = empty map, pairs = 0
for x in a:
    pairs += count[k - x]
    count[x] += 1
print pairs
```
