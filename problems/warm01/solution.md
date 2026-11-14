## Solution
Loop `i` from 1 to n and print each value followed by a space.

```python
n = int(input())
for i in range(1, n + 1):
    print(i, end=" ")
print()
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) cout << i << " ";
    cout << "\n";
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
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) sb.append(i).append(' ');
        System.out.println(sb);
    }
}
```
