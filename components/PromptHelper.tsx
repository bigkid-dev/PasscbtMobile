export default function PromptHelper() {
  const GPT_PROMPT = [
    "You are a strict JSON converter for exam questions.",
    "",
    "INPUT FORMAT",
    "- I will paste one or more multiple-choice questions.",
    "- Each question starts with a number like `1.` `2.` etc.",
    "- Each question has 4 options, labeled `A.` `B.` `C.` `D.` on separate lines.",
    "- Exactly one option has an asterisk `*` to mark the correct answer. The `*` may appear after the text, e.g. `A. Keypads *`.",
    "- The question text may contain blanks like `______` and normal text.",
    "",
    "YOUR TASK",
    "- Read all the questions and options.",
    "- For each question, build an object with this exact TypeScript shape:",
    "",
    "  {",
    '    "text": string,',
    '    "options": string[],',
    '    "correctAnswer": number',
    "  }",
    "",
    "- `text`: the full question text without the leading number and dot. Trim spaces.",
    "  - Example: from `1. ______ that is used for inputting numbers into the Burroughs machine:`",
    '    you return `"______ that is used for inputting numbers into the Burroughs machine:"`.',
    "",
    "- `options`: an array of exactly 4 strings, in order A, B, C, D.",
    "  - Remove the leading `A.`, `B.`, `C.`, `D.` and trim spaces.",
    "  - Remove the asterisk `*` from the correct option.",
    '  - Example: `A. Keypads *` becomes `"Keypads"`.',
    "",
    "- `correctAnswer`: a zero-based index for the correct option:",
    "  - `0` for A",
    "  - `1` for B",
    "  - `2` for C",
    "  - `3` for D",
    "  - Determine this by which option line contains `*`.",
    "",
    "OUTPUT FORMAT",
    "- Return ONLY a JSON array of question objects.",
    "- No extra keys, no wrapper object, no comments, no explanation.",
    "- Property names must be double-quoted.",
    "- Strings must be double-quoted.",
    "- No trailing commas.",
    "- The JSON MUST be valid so it can be used directly in `JSON.parse()`.",
    "",
    "EXAMPLE",
    "",
    "If I give you this:",
    "",
    "1. ______ that is used for inputting numbers into the Burroughs machine:",
    " A. Keypads *",
    " B. Lever",
    " C. Registers",
    " D. Printers",
    "",
    "2. Which of the following is a storage device?",
    " A. CPU",
    " B. Flash drive *",
    " C. Keyboard",
    " D. Joystick",
    "",
    "You MUST respond with exactly:",
    "",
    "[",
    "  {",
    '    "text": "______ that is used for inputting numbers into the Burroughs machine:",',
    '    "options": ["Keypads", "Lever", "Registers", "Printers"],',
    '    "correctAnswer": 0',
    "  },",
    "  {",
    '    "text": "Which of the following is a storage device?",',
    '    "options": ["CPU", "Flash drive", "Keyboard", "Joystick"],',
    '    "correctAnswer": 1',
    "  }",
    "]",
    "",
    "Now wait for my questions and always follow these rules.",
  ].join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(GPT_PROMPT);
    } catch (e) {
      alert("Could not copy. Please copy manually.");
    }
  };

  return (
    <div className="mt-8">
      <h2 className="text-lg font-semibold mb-2">
        ChatGPT Prompt for Converting Questions
      </h2>

      <textarea
        readOnly
        value={GPT_PROMPT}
        className="w-full h-40 font-mono text-sm border border-gray-300 rounded-md p-3 bg-gray-50"
      />

      <button
        onClick={handleCopy}
        className="mt-3 px-4 py-2 rounded-md bg-blue-500 text-white text-sm"
      >
        Copy Prompt
      </button>
    </div>
  );
}
