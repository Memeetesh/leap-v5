## Loops: repeat without rewriting
A **loop** runs the same lines again and again. Here it runs once per hop, and a variable `i` holds the number of the current hop.

```python
n = int(input())
for i in range(1, n + 1):    # i = 1, 2, ..., n
    print(i, end=" ")        # end=" " keeps everything on one line
```

```cpp
int n;
cin >> n;
for (int i = 1; i <= n; i++) {
    cout << i << " ";
}
```

```java
int n = nextInt();
for (int i = 1; i <= n; i++) {
    System.out.print(i + " ");
}
```

### Watch out
- Start at **1** and include **n**. In Python, `range(1, n + 1)` does that; `range(n)` gives 0 to n − 1.
- A space after the last number is fine. The judge ignores extra spaces at the end of a line.
