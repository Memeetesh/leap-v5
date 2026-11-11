## Solution
Simulate with a stack. Every character is pushed or popped once, so O(total length).

```python
import sys
d = sys.stdin.read().split()
pair = {")": "(", "]": "[", "}": "{"}
out = []
for s in d[1:1 + int(d[0])]:
    st, ok = [], True
    for c in s:
        if c in pair:
            if not st or st.pop() != pair[c]:
                ok = False; break
        else:
            st.append(c)
    out.append("YES" if ok and not st else "NO")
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
        vector<char> st; bool ok = true;
        for (char c : s) {
            if (c == '(' || c == '[' || c == '{') st.push_back(c);
            else {
                char o = c == ')' ? '(' : c == ']' ? '[' : '{';
                if (st.empty() || st.back() != o) { ok = false; break; }
                st.pop_back();
            }
        }
        cout << (ok && st.empty() ? "YES" : "NO") << "\n";
    }
}
```
