import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

interface QuestionEditorProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export default function QuestionTextEditor({
  value,
  placeholder,
  onChange,
}: QuestionEditorProps) {
  const modules = {
    toolbar: [
      ["bold", "italic", "underline"],
      [{ script: "sub" }, { script: "super" }],
      [{ list: "ordered" }, { list: "bullet" }],
      ["clean"],
    ],
  };
  const formats = ["bold", "italic", "underline", "script", "list"];

  return (
    <ReactQuill
      theme={"snow"}
      placeholder={placeholder}
      onChange={onChange}
      value={value}
      modules={modules}
      formats={formats}
      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  );
}
