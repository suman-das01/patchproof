# PatchProof

**Which lines did this patch add that our tests never exercised?**

PatchProof compares a Git diff with LCOV test results, checks a changed-line coverage threshold and prepares a focused prompt for human or AI-assisted review. It runs locally on Node.js 24 with no third-party dependencies, API key or network calls.

## Try it in a minute

From the project root with Node.js 24 installed, run

```sh
npm test
npm run demo
```

The demo checks a shipping rule. Standard delivery becomes free at ₹500, while express delivery always costs ₹99. Amounts are stored in paise. Two passing tests cover standard shipping on either side of the cutoff. Neither asks for express shipping.

| Test suite | Changed lines hit | Gate at 90% | If express accidentally costs ₹0 |
| --- | ---: | --- | --- |
| Standard delivery only | 2 of 3 (66.7%) | FAIL | Bug goes unnoticed |
| With express regression test | 3 of 3 (100%) | PASS | Assertion catches the bug |

The first FAIL is intentional. The demo succeeds only when the result changes as expected. It then changes the fee in a temporary copy, runs both suites and removes that copy. See [the regression test](example/regression.mjs) and [mutation check](example/mutation.mjs).

## Review a real change

Run tests against the same checkout used to generate the diff. The example below reviews tracked changes to PatchProof itself since HEAD. Substitute the relevant base commit and source path for another project. Use a shell that writes UTF-8 output.

```sh
git -c core.quotePath=false diff --no-color --unified=0 HEAD -- patchproof.mjs > changes.diff
node --experimental-test-coverage --test --test-reporter=lcov --test-reporter-destination=tests.lcov test/*.test.mjs
node patchproof.mjs changes.diff tests.lcov reports/current 90
```

Stop if the test command fails. A clean checkout gives SKIP because the diff is empty. Git diff excludes untracked files. Stage new files to include them when comparing with HEAD.

| Output | Use |
| --- | --- |
| review.md | Read the first 100 lines of evidence in a Markdown table |
| review.json | Inspect every eligible addition, its source and hit status |
| review-prompt.txt | Review the flagged lines with an AI assistant after checking the contents |

Exit code 0 means PASS or SKIP, 1 means FAIL, and 2 signals an input or processing error. The default threshold is 90%. GitHub Actions runs the tests and demo on pushes and pull requests. Pull requests also gate changes to patchproof.mjs and show results in the job summary.

## How the decision works

1. Parse unified diff hunks. Added lines and context advance the new-file cursor. Deleted lines leave it unchanged.
2. Match paths and line numbers to LCOV records. Combine repeated records for the same line.
3. Count eligible added lines with a positive execution count. A zero count is a miss. Missing evidence is unknown and fails the gate, even at a zero threshold.
4. Divide hits by eligible additions and compare the unrounded result with the threshold.

Only JS and TS family files are considered. Blank lines, standalone braces and some punctuation, and single-line comments are excluded. The filter is a heuristic. Type-only declarations and block comments may require manual inspection. Use source-mapped LCOV for transpiled projects. Binary changes, combined diffs and quoted Git paths are outside the supported format.

## AI-assisted review exercise

Read reports/before/review-prompt.txt after the demo. Supply the shipping rule as context and ask for a test. Check that the proposed assertion uses 9900 paise and covers the exact ₹500 boundary. Compare it with the included regression test. Ask why simply executing the function without checking its return value would be insufficient.

Review local reports for secrets or proprietary code before sharing. Treat patch content as untrusted. The CLI does not call a model or execute the supplied diff. This project was built with AI assistance.

## Design trade-off

Line coverage can identify an untested path but cannot establish that the logic is correct. A wrong expected value can still produce a passing test. The controlled mutation supplies evidence that one specific mistake would be detected. The current implementation reads both inputs into memory and is intended for ordinary pull requests.
