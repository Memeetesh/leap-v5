## Decisions with if / else
`if` checks a condition and runs its block only when the condition is true. `else` runs when it is false.

The **remainder** operator `%` gives what's left after dividing: `7 % 2` is `1` and `8 % 2` is `0`. So a number is even exactly when `n % 2 == 0`.

```python
n = int(input())
if n % 2 == 0:
    print("Even")
else:
    print("Odd")
```

```cpp
long long n;
cin >> n;
if (n % 2 == 0) cout << "Even";
else cout << "Odd";
```

```java
long n = nextLong();
if (n % 2 == 0) System.out.println("Even");
else System.out.println("Odd");
```

### Watch out
- In C++ and Java, `-7 % 2` is **−1**, not 1. Test `n % 2 == 0` for even; don't test `n % 2 == 1` for odd.
- **n** goes up to 10<sup>18</sup>: use `long long` in C++ and `long` in Java.
- Print exactly `Even` or `Odd`. `even` or `EVEN` is a different answer.
