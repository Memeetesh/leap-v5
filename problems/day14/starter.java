import java.util.*;
import java.io.*;

public class Main {
    // fast input: next() reads the next word from any line
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st = new StringTokenizer("");
    static String next() throws IOException {
        while (!st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }
    static int nextInt() throws IOException { return Integer.parseInt(next()); }
    static long nextLong() throws IOException { return Long.parseLong(next()); }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        long[] h = new long[n];
        for (int i = 0; i < n; i++) h[i] = nextLong();

        int[] ans = new int[n];
        Arrays.fill(ans, -1);
        // your code here: fill ans with the 1-based position of the nearest taller frog to the right
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(ans[i]).append(i + 1 < n ? " " : "\n");
        System.out.print(out);
    }
}
