## Counting with a condition
Put an `if` inside a loop: a counter starts at 0, and every time the condition is true you add 1.

```python
n, k = map(int, input().split())
h = list(map(int, input().split()))
count = 0
for x in h:
    if x > k:
        count += 1
print(count)
```

```cpp
int n;
long long k;
cin >> n >> k;
int count = 0;
for (int i = 0; i < n; i++) {
    long long x;
    cin >> x;
    if (x > k) count++;
}
cout << count;
```

```java
int n = nextInt();
long k = nextLong();
int count = 0;
for (int i = 0; i < n; i++) if (nextLong() > k) count++;
System.out.println(count);
```

### Watch out
- "Strictly taller" means `>`, not `>=`. A reed exactly **k** tall doesn't count.
- If no reed is tall enough, the answer is `0`. Your code should still print it.
