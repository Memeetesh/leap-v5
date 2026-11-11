## Sorting with your own rule
Every language can sort, and you can tell it **how** to compare two items.

Rule: taller first; on equal height, alphabetical name.

**Python**: sort by a key. A negative height makes "bigger" come first:
```python
frogs.sort(key=lambda f: (-f.height, f.name))
```

**C++**: pass a comparator that returns true if `a` should come before `b`:
```cpp
sort(v.begin(), v.end(), [](auto &a, auto &b) {
    if (a.h != b.h) return a.h > b.h;
    return a.name < b.name;
});
```

**Java**: the same idea with `Comparator`:
```java
Arrays.sort(f, (a, b) -> a.h != b.h ? Integer.compare(b.h, a.h) : a.name.compareTo(b.name));
```

### Watch out
In C++ a comparator must return **false** for equal items. Using `>=` instead of `>` can crash the program.
