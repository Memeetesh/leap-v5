## Solution
Read both numbers and print their sum. The only trap is the size: values reach 10<sup>18</sup>, so C++ and Java need 64-bit integers.

```python
a, b = map(int, input().split())
print(a + b)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    long long a, b;
    cin >> a >> b;
    cout << a + b << "\n";
}
```
