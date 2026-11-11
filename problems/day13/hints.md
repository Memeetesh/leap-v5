The bracket that closes next must match the **most recent** opening bracket that is still open.
---
Use a stack: push openings, and on a closing bracket check that the top is its partner, then pop. At the end the stack must be empty.
---
```
for each song:
    stack = empty, ok = true
    for c in song:
        if c is an opening: push c
        else if stack empty or top != partner(c): ok = false; break
        else: pop
    print YES if ok and stack empty else NO
```
