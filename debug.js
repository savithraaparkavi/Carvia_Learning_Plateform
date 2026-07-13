const { ESLint } = require("eslint");

async function lintAndFix(code) {
  const eslint = new ESLint({ fix: true });
  const results = await eslint.lintText(code);
  const fixedCode = results[0].output || code;
  return fixedCode;
}

// Example usage
(async () => {
  const studentCode = "var x= 5 console.log(x)";
  const corrected = await lintAndFix(studentCode);
  console.log("Corrected Code:\n", corrected);
})();
