Keep a running total that starts at 0 and add every number to it.
---
The total can be 10<sup>5</sup> × 10<sup>9</sup> = 10<sup>14</sup>. An `int` only holds about 2 × 10<sup>9</sup>, so use `long long` (C++) or `long` (Java) for the total.
---
```
read n
total = 0            (a long long / long)
repeat n times:
    read x
    total = total + x
print total
```
