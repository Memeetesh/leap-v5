## Solution
Check each word with two pointers moving inward. O(total length).

```python
import sys
data = sys.stdin.read().split()
t = int(data[0])
print("\n".join("YES" if w == w[::-1] else "NO" for w in data[1:1 + t]))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int t; cin >> t;
    while (t--) {
        string w; cin >> w;
        int i = 0, j = (int)w.size() - 1;
        bool ok = true;
        while (i < j) { if (w[i] != w[j]) { ok = false; break; } i++; j--; }
        cout << (ok ? "YES" : "NO") << "\n";
    }
}
```
