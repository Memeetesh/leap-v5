## Walking an array backwards
Positions (indexes) in an array start at **0**, so the last element is at **n − 1**. To go backwards, start the loop at `n - 1` and count down to `0`.

```python
n = int(input())
a = list(map(int, input().split()))
for i in range(n - 1, -1, -1):   # n-1, n-2, ..., 0
    print(a[i], end=" ")
```

```cpp
int n;
cin >> n;
vector<long long> a(n);
for (auto &x : a) cin >> x;
for (int i = n - 1; i >= 0; i--) cout << a[i] << " ";
```

```java
int n = nextInt();
long[] a = new long[n];
for (int i = 0; i < n; i++) a[i] = nextLong();
StringBuilder sb = new StringBuilder();
for (int i = n - 1; i >= 0; i--) sb.append(a[i]).append(' ');
System.out.println(sb);
```

### Watch out
- The last index is **n − 1**, not n. Reading `a[n]` is outside the array: Python and Java crash, and C++ quietly prints garbage.
- Python shortcut: `a[::-1]` is the list reversed.
