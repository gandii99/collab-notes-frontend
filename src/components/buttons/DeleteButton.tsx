import SvgDelete from "../svg-icons/SvgDelete";

const DeleteButton = ({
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
      className="flex gap-x-1 items-center text-sm bg-red-500 text-white px-1 py-1 rounded cursor-pointer hover:bg-red-600 transition"
      title={title}
    >
      <SvgDelete /> {content && <span className="pr-1">{content}</span>}
    </button>
  );
};

export default DeleteButton;
