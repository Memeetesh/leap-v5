## Solution
Two passes per song with 26 counters. O(total length).

```python
import sys
from collections import Counter
d = sys.stdin.read().split()
out = []
for w in d[1:1 + int(d[0])]:
    c = Counter(w)
    out.append(next((ch for ch in w if c[ch] == 1), "-1"))
print("\n".join(out))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int t; cin >> t;
    while (t--) {
        string s; cin >> s;
        int cnt[26] = {0};
        for (char c : s) cnt[c - 'a']++;
        char ans = 0;
        for (char c : s) if (cnt[c - 'a'] == 1) { ans = c; break; }
        if (ans) cout << ans << "\n"; else cout << "-1\n";
    }
}
```
