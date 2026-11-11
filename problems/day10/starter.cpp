#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<pair<long long, long long>> mats(n);   // (l, r)
    for (auto &m : mats) cin >> m.first >> m.second;

    // your code here: print the number of rafts and the total length covered

    return 0;
}
