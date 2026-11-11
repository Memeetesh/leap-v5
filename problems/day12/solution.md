## Solution
Binary search on the longest hop D. For a fixed D, hopping greedily to the farthest reachable pad uses the fewest hops, so D is feasible exactly when that count is ≤ k. Starting `lo` at the biggest gap means the greedy never gets stuck. O(n log(distance)).

```python
import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
p = list(map(int, d[2:2 + n]))

def hops(D):
    h, i = 0, 0
    while i < n - 1:
        j = i
        while j + 1 < n and p[j + 1] - p[i] <= D:
            j += 1
        i, h = j, h + 1
    return h

lo, hi = max(p[i + 1] - p[i] for i in range(n - 1)), p[-1] - p[0]
while lo < hi:
    mid = (lo + hi) // 2
    if hops(mid) <= k: hi = mid
    else: lo = mid + 1
print(lo)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, k; cin >> n >> k;
    vector<long long> p(n);
    for (auto &x : p) cin >> x;
    auto hops = [&](long long D) {
        int h = 0, i = 0;
        while (i < n - 1) {
            int j = i;
            while (j + 1 < n && p[j + 1] - p[i] <= D) j++;
            i = j; h++;
        }
        return h;
    };
    long long lo = 0, hi = p[n - 1] - p[0];
    for (int i = 0; i + 1 < n; i++) lo = max(lo, p[i + 1] - p[i]);
    while (lo < hi) {
        long long mid = (lo + hi) / 2;
        if (hops(mid) <= k) hi = mid; else lo = mid + 1;
    }
    cout << lo << "\n";
}
```
