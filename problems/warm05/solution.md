## Solution
Go through the reeds once and count the ones with height greater than k. Remember that "strictly taller" means `>`.

```python
n, k = map(int, input().split())
h = list(map(int, input().split()))
print(sum(1 for x in h if x > k))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    long long k;
    cin >> n >> k;
    int count = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        if (x > k) count++;
    }
    cout << count << "\n";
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
        long k = nextLong();
        int count = 0;
        for (int i = 0; i < n; i++) if (nextLong() > k) count++;
        System.out.println(count);
    }
}
```
