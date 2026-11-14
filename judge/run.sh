#!/bin/bash
# Runs INSIDE the Judge0 sandbox (language 89, "multi-file program"), shipped as the file `run`.
# stdin: first line "LANG TL_MS MEM_MB MODE(submit|run|hash)", then the participant's source code
# (Judge0 doesn't pass command-line arguments to multi-file programs)
# tests/NNN.in = input, tests/NNN.h = sha256 of the whitespace-normalised expected output ("-" = custom input, no check).
# Only hashes are in the box, so a program that snoops the filesystem can't read expected answers.
# Prints one line per test: VERDICT CPU_MS STDOUT_B64 STDERR_B64   ("-" for empty). Compile failure: "CE 0 - <b64 log>".
# MODE hash (admin's reference solution on new tests): the third field is the sha256 of the normalised output instead.
# The participant's program runs as the same user as this script and can change any file in the box, so: the whole
# script is one { } block (bash parses all of it before running, so rewriting `run` mid-run does nothing), the expected
# hashes are read into memory before any participant code runs, tests/ is unreadable while compiling (an #include of a
# test would print it in the compile error), and anything the program leaves running is killed before it's checked.
{
read -r L TL MEM MODE
cat > src
G=/usr/local/gcc-9.2.0
export LD_LIBRARY_PATH=$G/lib64
VLIM=$((MEM * 1024))
case $L in
  cpp)  mv src main.cpp;  C=($G/bin/g++ -O2 -std=c++17 -o a.out main.cpp); R=(./a.out) ;;
  c)    mv src main.c;    C=($G/bin/gcc -O2 -std=c11 -o a.out main.c -lm); R=(./a.out) ;;
  java) mv src Main.java; C=(/usr/local/openjdk13/bin/javac -J-Xmx256m Main.java); R=(/usr/local/openjdk13/bin/java -Xss64m -Xmx${MEM}m Main); VLIM=unlimited ;;
  py)   mv src main.py;   C=(); R=(/usr/local/python-3.8.1/bin/python3 main.py); VLIM=$((MEM * 2048)) ;;
  js)   mv src main.js;   C=(); R=(/usr/local/node-12.14.0/bin/node --stack-size=65500 main.js); VLIM=unlimited ;;
  *)    echo "CE 0 - $(echo unknown language | base64 -w0)"; exit 0 ;;
esac
T=(tests/*.in); declare -A H
for f in "${T[@]}"; do H[$f]=$(cat "${f%.in}.h"); done
chmod 000 tests 2> /dev/null
if [ ${#C[@]} -gt 0 ] && ! "${C[@]}" > ce.txt 2>&1; then
  echo "CE 0 - $(head -c 3000 ce.txt | base64 -w0)"; exit 0
fi
chmod 700 tests 2> /dev/null
HARD=$((TL * 3 / 1000 + 2))   # wall-clock cap in seconds; the verdict itself uses CPU time
b64() { [ -s "$1" ] && head -c "$2" "$1" | base64 -w0 || echo -; }
# CPU ms used by finished child processes so far, into $CPU. `times` must run in THIS shell: a pipe or $(...)
# forks a subshell that has no children of its own. (bash's `time` keyword loses its report in this sandbox.)
cpu() { times > tm.txt; CPU=$(awk 'NR == 2 { split($1, u, /[ms]/); split($2, s, /[ms]/); printf "%d", (u[1] * 60 + u[2] + s[1] * 60 + s[2]) * 1000 }' tm.txt); }
for f in "${T[@]}"; do
  t0=$(date +%s%N); cpu; c0=$CPU
  ( ulimit -v $VLIM; exec timeout -s KILL $HARD "${R[@]}" < "$f" > out.txt 2> err.txt ) 2> /dev/null
  rc=$?
  kill -9 -1 2> /dev/null   # every other process of this user in the box: whatever the program left in the background
  wall=$(( ($(date +%s%N) - t0) / 1000000 ))
  cpu; ms=$(( CPU - c0 ))
  if [ "$ms" -gt "$TL" ] || [ "$wall" -ge $((HARD * 1000 - 50)) ]; then v=TLE
  elif [ $rc -ne 0 ]; then v=RE
  elif [ "${H[$f]}" = "-" ]; then v=OK
  elif [ "$(tr -s ' \t\r\n' '\n' < out.txt | awk NF | sha256sum | cut -c1-64)" = "${H[$f]}" ]; then v=AC
  else v=WA; fi
  if [ "$MODE" = run ]; then echo "$v $ms $(b64 out.txt 4000) $(b64 err.txt 2000)"
  elif [ "$MODE" = hash ]; then echo "$v $ms $(tr -s ' \t\r\n' '\n' < out.txt | awk NF | sha256sum | cut -c1-64) $([ $v = RE ] && b64 err.txt 2000 || echo -)"
  else echo "$v $ms - $([ $v = RE ] && b64 err.txt 2000 || echo -)"; fi
  [ "$MODE" = submit ] && [ $v != AC ] && break   # stop at the first failing test
  [ "$MODE" = hash ] && [ $v != OK ] && break
done
exit 0
}
