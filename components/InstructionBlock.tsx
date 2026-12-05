export default function PromptInstructions() {
  return (
    <div className="w-full mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg shadow-sm">
      <h2 className="text-xl font-semibold text-blue-900 mb-3">
        How to Convert Exam Questions using ChatGPT
      </h2>

      <ol className="list-decimal list-inside space-y-2 text-blue-900">
        <li>
          Copy the full ChatGPT Prompt below using the{" "}
          <strong>“Copy Prompt”</strong> button.
        </li>
        <li>
          Open ChatGPT (any browser or device) and <strong>paste the prompt</strong> there.
        </li>
        <li>
          After pasting, ChatGPT will wait. Now <strong>paste your raw exam questions</strong>
          in the ChatGPT chat (questions with options and the correct answer marked
          with * as usual).
        </li>
        <li>
          ChatGPT will return a clean <strong>JSON array</strong> of questions in the exact
          format your CBT system requires.
        </li>
        <li>
          Copy the JSON output and go back to your CBT platform’s{" "}
          <strong>Add Question</strong> section.
        </li>
        <li>
          Paste the JSON directly into your textbox or upload handler.  
          It will parse perfectly with <code>JSON.parse()</code> without errors.
        </li>
      </ol>

      <div className="mt-4 p-3 bg-white border border-blue-200 rounded-md text-sm text-blue-800">
        <strong>Tip:</strong>  
        You can paste more than one question at a time into ChatGPT, as long as each
        question has A–D options and one option contains an asterisk (*).
      </div>
    </div>
  );
}
