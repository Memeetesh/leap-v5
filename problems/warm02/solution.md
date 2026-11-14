## Solution
A number is even when dividing by 2 leaves nothing over, so check `n % 2 == 0`. Checking `== 0` (not `== 1`) also works for negative numbers in C++ and Java, and `long long` / `long` holds values up to 10<sup>18</sup>.

```python
n = int(input())
print("Even" if n % 2 == 0 else "Odd")
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    long long n;
    cin >> n;
    cout << (n % 2 == 0 ? "Even" : "Odd") << "\n";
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
        long n = nextLong();
        System.out.println(n % 2 == 0 ? "Even" : "Odd");
    }
}
```
