#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<pair<string, long long>> frogs(n);   // (name, height)
    for (auto &f : frogs) cin >> f.first >> f.second;

    // your code here: sort tallest first, ties alphabetical, then print the names

    return 0;
}
