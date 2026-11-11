## Solution
One pass with a hash map of counts. Each element adds the number of earlier elements equal to k − x, which counts every pair exactly once. O(n).

```python
import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
seen, pairs = {}, 0
for x in map(int, d[2:2 + n]):
    pairs += seen.get(k - x, 0)
    seen[x] = seen.get(x, 0) + 1
print(pairs)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    unordered_map<long long, long long> seen;
    seen.reserve(2 * n);
    long long pairs = 0;
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        auto it = seen.find(k - x);
        if (it != seen.end()) pairs += it->second;
        seen[x]++;
    }
    cout << pairs << "\n";
}
```
