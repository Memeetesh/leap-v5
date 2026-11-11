## How a judge reads your code
Every LEAP problem works the same way:

1. Your program **reads** the input (from standard input, just like typing it in).
2. It **prints** the answer (to standard output).
3. The judge compares your output with the correct answer.

That's it. Don't print messages like `Enter a number:`. The judge doesn't read them, and they make your answer wrong.

### Example
Input `2 3` means "a is 2, b is 3". The judge expects exactly `5`.

```python
a, b = map(int, input().split())
print(a + b)
```

```cpp
long long a, b;
cin >> a >> b;
cout << a + b;
```

### Watch out
Numbers here can be as big as 10<sup>18</sup>. In C++ and Java, an `int` only holds about 2 × 10<sup>9</sup>, so use **`long long`** (C++) or **`long`** (Java). Python has no limit.

**Your turn:** press **Run** to test on the samples, then **Submit**.
