## Solution
Walk through the pads once, adding to a total and tracking the largest value. Using `>` (not `>=`) keeps the earliest position on ties. O(n) time.

```python
import sys
data = sys.stdin.buffer.read().split()
n = int(data[0])
total, best, pos = 0, -1, 0
for i in range(1, n + 1):
    x = int(data[i])
    total += x
    if x > best:
        best, pos = x, i
print(total, pos)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    long long total = 0, best = -1; int pos = 0;
    for (int i = 1; i <= n; i++) {
        long long x; cin >> x;
        total += x;
        if (x > best) { best = x; pos = i; }
    }
    cout << total << " " << pos << "\n";
}
```
