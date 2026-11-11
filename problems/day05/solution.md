## Solution
Build prefix sums in O(n), then answer each question in O(1). Total O(n + q).

```python
import sys
from itertools import accumulate
d = sys.stdin.buffer.read().split()
n, q = int(d[0]), int(d[1])
p = [0] + list(accumulate(map(int, d[2:2 + n])))
it = iter(map(int, d[2 + n:2 + n + 2 * q]))
print("\n".join(str(p[r] - p[l - 1]) for l, r in zip(it, it)))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; cin >> n >> q;
    vector<long long> p(n + 1, 0);
    for (int i = 1; i <= n; i++) { long long x; cin >> x; p[i] = p[i - 1] + x; }
    while (q--) { int l, r; cin >> l >> r; cout << p[r] - p[l - 1] << "\n"; }
}
```
