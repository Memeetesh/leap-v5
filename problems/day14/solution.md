## Solution
A monotonic stack of indexes still waiting for a taller frog. Each index is pushed and popped at most once: O(n).

```python
import sys
d = sys.stdin.buffer.read().split()
n = int(d[0])
h = list(map(int, d[1:1 + n]))
ans, st = [-1] * n, []
for i, x in enumerate(h):
    while st and h[st[-1]] < x:
        ans[st.pop()] = i + 1
    st.append(i)
print(*ans)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> h(n);
    for (auto &x : h) cin >> x;
    vector<int> ans(n, -1), st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && h[st.back()] < h[i]) { ans[st.back()] = i + 1; st.pop_back(); }
        st.push_back(i);
    }
    for (int i = 0; i < n; i++) cout << ans[i] << (i + 1 < n ? ' ' : '\n');
}
```
