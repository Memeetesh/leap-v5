## Solution
Sort by start, then sweep, extending the current raft or closing it. O(n log n).

```python
import sys
d = sys.stdin.buffer.read().split()
n = int(d[0])
it = iter(map(int, d[1:1 + 2 * n]))
mats = sorted(zip(it, it))
rafts = total = 0
cl, cr = mats[0]
for l, r in mats[1:]:
    if l <= cr:
        cr = max(cr, r)
    else:
        rafts += 1; total += cr - cl; cl, cr = l, r
rafts += 1; total += cr - cl
print(rafts, total)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long, long long>> m(n);
    for (auto &p : m) cin >> p.first >> p.second;
    sort(m.begin(), m.end());
    long long cl = m[0].first, cr = m[0].second, rafts = 0, total = 0;
    for (int i = 1; i < n; i++) {
        if (m[i].first <= cr) cr = max(cr, m[i].second);
        else { rafts++; total += cr - cl; cl = m[i].first; cr = m[i].second; }
    }
    rafts++; total += cr - cl;
    cout << rafts << " " << total << "\n";
}
```
