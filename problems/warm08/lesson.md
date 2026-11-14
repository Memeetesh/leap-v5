## Nested loops and patterns
A loop inside a loop is a **nested loop**. The outer loop picks the row; the inner loop prints that row's stars. After each row, move to a new line.

```python
n = int(input())
for i in range(1, n + 1):       # row i
    for j in range(i):          # i stars
        print("*", end="")
    print()                     # new line
```

```cpp
int n;
cin >> n;
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) cout << '*';
    cout << '\n';
}
```

```java
int n = nextInt();
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= n; i++) {
    for (int j = 1; j <= i; j++) sb.append('*');
    sb.append('\n');
}
System.out.print(sb);
```

### Watch out
- No spaces between the stars: `***`, not `* * *`.
- Python shortcut: `"*" * i` is a string of i stars.
