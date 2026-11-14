## Solution
Add the numbers into a running total. The only trap is the size: the total reaches 10<sup>14</sup>, so it needs a 64-bit integer in C++ and Java.

```python
n = int(input())
a = list(map(int, input().split()))
print(sum(a))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    long long total = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        total += x;
    }
    cout << total << "\n";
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
        long total = 0;
        for (int i = 0; i < n; i++) total += nextLong();
        System.out.println(total);
    }
}
```
