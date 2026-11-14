## Strings: working with text
A **string** is a row of characters, a lot like an array: `s[0]` is the first letter and the length is `len(s)` (Python), `s.size()` (C++) or `s.length()` (Java).

To count vowels, look at every character and check whether it is one of the five.

```python
s = input().strip()
count = 0
for c in s:
    if c in "aeiou":
        count += 1
print(count)
```

```cpp
string s;
cin >> s;
int count = 0;
for (char c : s)
    if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
cout << count;
```

```java
String s = next();
int count = 0;
for (int i = 0; i < s.length(); i++) {
    char c = s.charAt(i);
    if ("aeiou".indexOf(c) >= 0) count++;
}
System.out.println(count);
```

### Watch out
- In C++ and Java, a single character goes in **single quotes**: `'a'`. Double quotes `"a"` make a string, which is a different type.
- `y` is not a vowel in this problem.
