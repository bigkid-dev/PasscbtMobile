interface loaderType {
  color?: string;
}

export const Loader = ({ color }: loaderType) => {
  return (
    <div
      className={`h-6 w-6 rounded-full animate-spin  border-2 ${color ? `border-[${color}] border-t-emerald-400/30` : `border-emerald-400 border-t-emerald-400/30`}`}
    ></div>
  );
};
