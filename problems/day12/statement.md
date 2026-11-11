There are **n** lily pads in a straight line. Pad **i** is at position **p<sub>i</sub>**, and the positions are given in increasing order. The frog starts on the first pad and must reach the last one.

Each hop goes forward from one pad to another (it can skip pads), and the frog can make **at most k hops**. Long hops are tiring, so the frog wants the **longest single hop to be as short as possible**.

What's the smallest possible length of the longest hop?

### Input
- The first line has **n** and **k**.
- The second line has **n** integers p<sub>1</sub> < p<sub>2</sub> < … < p<sub>n</sub>.

### Output
Print the smallest possible value of the longest hop.

### Constraints
- 2 ≤ n ≤ 10<sup>5</sup>
- 1 ≤ k ≤ n − 1
- 0 ≤ p<sub>i</sub> ≤ 10<sup>9</sup>

> Turn the question around. *"Can the frog finish if every hop is at most D?"* is easy to check greedily. The answer changes from no to yes exactly once as D grows, so **binary search on D**.

### Explanation of sample 1
With 2 hops, the frog lands on one pad in between. Landing on 5 gives hops 0 → 5 and 5 → 10, both of length 5. Landing on 2 or 9 makes one of the hops longer (8 or 9), so the answer is 5.
