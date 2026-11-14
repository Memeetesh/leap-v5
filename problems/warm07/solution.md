## Solution
Check every character once and count the vowels.

```python
s = input().strip()
print(sum(1 for c in s if c in "aeiou"))
```

```cpp
#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    cin >> s;
    int count = 0;
    for (char c : s)
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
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
        String s = next();
        int count = 0;
        for (int i = 0; i < s.length(); i++)
            if ("aeiou".indexOf(s.charAt(i)) >= 0) count++;
        System.out.println(count);
    }
}
```
