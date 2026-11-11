## Solution
Sort with a two-level key: height descending, then name ascending. O(n log n).

```python
import sys
d = sys.stdin.read().split()
n = int(d[0])
frogs = sorted(zip(d[1:2 * n + 1:2], map(int, d[2:2 * n + 2:2])), key=lambda f: (-f[1], f[0]))
print("\n".join(name for name, _ in frogs))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<pair<long long, string>> f(n);
    for (auto &p : f) cin >> p.second >> p.first;
    sort(f.begin(), f.end(), [](const auto &a, const auto &b) {
        if (a.first != b.first) return a.first > b.first;
        return a.second < b.second;
    });
    for (auto &p : f) cout << p.second << "\n";
}
```
