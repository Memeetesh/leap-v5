## Solution
Sort each name's letters to get its signature, count signatures in a hash map, then add v·(v−1)/2 for every group. Names are at most 20 letters, so sorting each is cheap.

```python
import sys
from collections import Counter
d = sys.stdin.read().split()
c = Counter("".join(sorted(w)) for w in d[1:1 + int(d[0])])
print(sum(v * (v - 1) // 2 for v in c.values()))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    unordered_map<string, long long> cnt;
    for (int i = 0; i < n; i++) { string w; cin >> w; sort(w.begin(), w.end()); cnt[w]++; }
    long long ans = 0;
    for (auto &kv : cnt) ans += kv.second * (kv.second - 1) / 2;
    cout << ans << "\n";
}
```
