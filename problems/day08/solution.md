## Solution
Sort, then sweep with two pointers. Whenever the lightest remaining frog fits with the heaviest, it fits with everyone in between too. O(n log n) for the sort.

```python
import sys
d = sys.stdin.buffer.read().split()
n, k = int(d[0]), int(d[1])
a = sorted(map(int, d[2:2 + n]))
i, j, c = 0, n - 1, 0
while i < j:
    if a[i] + a[j] <= k:
        c += j - i; i += 1
    else:
        j -= 1
print(c)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    int i = 0, j = n - 1; long long c = 0;
    while (i < j) {
        if (a[i] + a[j] <= k) { c += j - i; i++; }
        else j--;
    }
    cout << c << "\n";
}
```
