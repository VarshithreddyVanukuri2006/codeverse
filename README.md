# CodeVerse

CodeVerse is an AI-assisted online judge and learning platform for students practicing programming and preparing for interviews. Use the [learning page](src/routes/learn.tsx) to explore a topic, work through [interview questions](src/routes/interview-questions.tsx), and keep [notes](src/routes/notes.tsx) on cases that surprised you.

[Hosted app](https://codeverse-orpin.vercel.app/) · [Report a problem](https://github.com/VarshithreddyVanukuri2006/codeverse/issues) · [Contribute](#contribute)

The hosted app returned a loading error on 21 December 2026. You can try the exercise below without an account or a running server.

## Practice — second distinct largest

Given an array of integers, return the second largest **distinct** value. Return `null` when fewer than two distinct values exist. For example, `[5, 5, 2]` should return `2`. Try writing your own function before opening the hints.

<details>
<summary>Hint 1 — repeated values</summary>

Compare the answer for [5, 2] with the answer for [5, 5, 2]. Should adding another copy of the maximum change anything?

</details>

<details>
<summary>Hint 2 — negative values</summary>

If all values are negative, initializing your two candidates to zero can introduce a number that never appeared in the input.

</details>

<details>
<summary>Reference implementation and seven tests</summary>

Save this as `second.mjs` and run `node second.mjs`. Replace the function with your own to check it against the same cases.

~~~js
import assert from 'node:assert/strict'

function second(values) {
  return [...new Set(values)].sort((a, b) => b - a)[1] ?? null
}

const cases = [
  [[3,1,2],2],
  [[5,5,2],2],
  [[-8,-2,-5],-5],
  [[4,4],null],
  [[0,-1,0],-1],
  [[1],null],
  [[],null],
]
for (const [input, expected] of cases) {
  assert.equal(second(input), expected, JSON.stringify(input))
}
console.log('All cases passed')
~~~

**Next challenge** — Can you solve it in one pass with constant extra space? Add a test where the correct answer is zero.

</details>

## Run the web app locally

Install Node.js and npm, then clone the project.

~~~sh
git clone https://github.com/VarshithreddyVanukuri2006/codeverse.git
cd codeverse
npm install
~~~

Copy [.env.example](.env.example) to a local `.env` file. Use your development Supabase project for the configuration. Keep private keys out of browser code and commits. Review [supabase](supabase/) for backend setup and [the integration](src/integrations/supabase/) for how the app connects.

Run `npm run dev` and open the local URL printed in the terminal. If sign-in fails, check the development project's allowed redirect URLs against the local address.

## Contribute

A useful first contribution is a small test that catches a plausible mistake. For example, try an input where the largest number appears three times. Explain which incorrect solution your case catches.

1. Search [existing issues](https://github.com/VarshithreddyVanukuri2006/codeverse/issues) for the problem or proposed improvement.
2. Fork the project and create a branch for one change.
3. Include the smallest input that reproduces the issue, the expected result and what happened instead. For UI changes, include the page and a screenshot with personal details removed.
4. Open a pull request describing what you changed and how you checked it. Keep hints separate from complete solutions so learners can choose how much help to reveal.
