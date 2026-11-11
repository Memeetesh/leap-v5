## Solution
Sort once (O(n log n)), then answer each question with an upper-bound binary search (O(log n)).

```python
import sys
from bisect import bisect_right
d = sys.stdin.buffer.read().split()
n, q = int(d[0]), int(d[1])
a = sorted(map(int, d[2:2 + n]))
print("\n".join(str(bisect_right(a, int(x))) for x in d[2 + n:2 + n + q]))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, q; cin >> n >> q;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    while (q--) {
        long long x; cin >> x;
        cout << (upper_bound(a.begin(), a.end(), x) - a.begin()) << "\n";
    }
}
```
