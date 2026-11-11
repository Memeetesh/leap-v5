#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<long long> h(n);
    for (auto &x : h) cin >> x;

    vector<int> ans(n, -1);
    // your code here: fill ans with the 1-based position of the nearest taller frog to the right
    for (int i = 0; i < n; i++) cout << ans[i] << (i + 1 < n ? ' ' : '\n');

    return 0;
}
