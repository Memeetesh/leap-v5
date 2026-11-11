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
        String[] name = new String[n];
        long[] height = new long[n];
        for (int i = 0; i < n; i++) { name[i] = next(); height[i] = nextLong(); }

        // your code here: sort tallest first, ties alphabetical, then print the names
    }
}
