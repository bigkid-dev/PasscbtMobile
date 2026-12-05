"use client";


export default function GradientContainer({
  children,
  classname,
}: {
  children: React.ReactNode;
  classname?: string;
}) {
  return (
    <div
      className={`bg-linear-to-br from-[#007F73] to-[#010002]  ${classname}`}
    >
      {children}
    </div>
  );
}
