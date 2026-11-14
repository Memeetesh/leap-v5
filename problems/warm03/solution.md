## Solution
Walk through the array once and keep the biggest value seen so far, starting from the first element (so all-negative inputs work).

```python
n = int(input())
a = list(map(int, input().split()))
best = a[0]
for x in a:
    if x > best:
        best = x
print(best)
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    long long best = a[0];
    for (long long x : a) best = max(best, x);
    cout << best << "\n";
}
```

```java
import java.util.*;
import java.io.*;

public class Main {
    // fast input: next() reads the next word from any line
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st = new StringTokenizer("");
    static String next() throws IOException {
        while (!st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long best = nextLong();
        for (int i = 1; i < n; i++) best = Math.max(best, nextLong());
        System.out.println(best);
    }
}
```
