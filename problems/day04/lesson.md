## Counting letters with an array of 26
When the values are small, like the 26 lowercase letters, you don't even need a hash map. An array of 26 counters works, indexed by `letter − 'a'`.

The problem needs **two passes**:
1. Count how many times each letter appears.
2. Walk the song again, and the first letter whose count is 1 is the answer.

```
song:   r i b b i t
counts: r1 i2 b2 t1
pass 2: r → count 1 → answer "r"
```

### In code
```cpp
int cnt[26] = {0};
for (char c : s) cnt[c - 'a']++;
for (char c : s) if (cnt[c - 'a'] == 1) { /* found */ }
```

### Watch out
Reset the counts for **each** song, and print `-1` when no letter appears exactly once.
