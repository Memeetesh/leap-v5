n = int(input())
rows = []
for i in range(1, n + 1):
    row = ""
    for j in range(i):
        row += "*"
    rows.append(row)
print("\n".join(rows))
