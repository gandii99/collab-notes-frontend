import clsx from "clsx";
import type { SVGProps } from "react";

const SvgAdd = (props: SVGProps<SVGSVGElement> & { className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 24 24"
      strokeWidth={2.5}
      stroke="currentColor"
      className={clsx("size-5", props.className)}
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4.5v15m7.5-7.5h-15"
        fill="currentColor"
      />
    </svg>
  );
};

export default SvgAdd;
