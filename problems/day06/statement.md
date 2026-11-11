Every frog has a name. Two frogs are **pond twins** if one name can be rearranged into the other, so `leap` and `peal` are twins, but `leap` and `leaps` aren't.

Given the names of **n** frogs, count the pairs of frogs that are pond twins.

### Input
- The first line has **n**.
- Each of the next **n** lines has one name of lowercase English letters.

### Output
Print the number of pairs (i, j) with i < j where name i is an anagram of name j.

### Constraints
- 1 ≤ n ≤ 10<sup>5</sup>
- 1 ≤ length of each name ≤ 20
- Two frogs may have exactly the same name, and they count as twins too.

### Explanation of the sample
`leap`, `pale` and `peal` are all anagrams of each other, which makes 3 pairs. `frog` and `gorf` make 1 more, so the answer is 4.
