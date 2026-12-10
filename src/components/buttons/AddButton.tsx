import SvgAdd from "../svg-icons/SvgAdd";

const AddButton = ({
  onClick,
  title,
  content,
}: {
  onClick: () => void;
  title?: string;
  content?: string;
}) => {
  return (
    <button
      onClick={onClick}
      className="flex gap-x-1 items-center text-sm border-2 border-blue-400 bg-blue-500 
      text-white px-1 py-1 rounded-md cursor-pointer hover:bg-blue-600 transition"
      title={title}
    >
      <SvgAdd className="size-5 " />{" "}
      {content && <span className="pr-1">{content}</span>}
    </button>
  );
};

export default AddButton;
