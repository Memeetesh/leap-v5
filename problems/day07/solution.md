## Solution
Track running prefix sums and the earliest index each one appeared. A run ending at i sums to k exactly when `prefix − k` was seen before, and the earliest such index gives the longest run. O(n).

```python
import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
first, s, best = {0: 0}, 0, 0
for i, x in enumerate(map(int, d[2:2 + n]), 1):
    s += x
    j = first.get(s - k)
    if j is not None and i - j > best:
        best = i - j
    if s not in first:
        first[s] = i
print(best)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    unordered_map<long long, int> first;
    first.reserve(2 * n);
    first[0] = 0;
    long long s = 0; int best = 0;
    for (int i = 1; i <= n; i++) {
        long long x; cin >> x; s += x;
        auto it = first.find(s - k);
        if (it != first.end()) best = max(best, i - it->second);
        if (!first.count(s)) first[s] = i;
    }
    cout << best << "\n";
}
```
