## Data types: int vs long long
A variable can only hold numbers up to a limit:

| Type | Largest value (about) |
|---|---|
| `int` (C++, Java) | 2 × 10<sup>9</sup> |
| `long long` (C++), `long` (Java) | 9 × 10<sup>18</sup> |
| Python `int` | no limit |

If a value goes past the limit, it **overflows** and silently turns into a wrong (often negative) number. No error, just a wrong answer.

```python
n = int(input())
a = list(map(int, input().split()))
total = 0
for x in a:
    total += x
print(total)
```

```cpp
int n;
cin >> n;
long long total = 0;          // not int!
for (int i = 0; i < n; i++) {
    long long x;
    cin >> x;
    total += x;
}
cout << total;
```

```java
int n = nextInt();
long total = 0;               // not int!
for (int i = 0; i < n; i++) total += nextLong();
System.out.println(total);
```

### Watch out
- The **total** is what overflows, even though every single number fits in an `int`. Make the variable that adds things up a `long long` / `long`.
