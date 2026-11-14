## Arrays: many values in a row
An **array** (a **list** in Python) keeps n values under one name. `a[0]` is the first value and `a[n - 1]` is the last.

To find the biggest, keep a "best so far" and walk through the array, updating it whenever you see something bigger.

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
int n;
cin >> n;
vector<long long> a(n);
for (auto &x : a) cin >> x;
long long best = a[0];
for (long long x : a) if (x > best) best = x;
cout << best;
```

```java
int n = nextInt();
long[] a = new long[n];
for (int i = 0; i < n; i++) a[i] = nextLong();
long best = a[0];
for (long x : a) if (x > best) best = x;
System.out.println(best);
```

### Watch out
- Start `best` at the **first element**, not at 0. If every catch is negative, 0 would be the wrong answer.
- Python's `max(a)` and C++'s `*max_element(a.begin(), a.end())` do this for you. It's still worth writing the loop once yourself.
