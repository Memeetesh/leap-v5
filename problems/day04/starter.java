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
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = next();
            // your code here: append the lonely letter (or -1) and a newline to out
        }
        System.out.print(out);
    }
}
