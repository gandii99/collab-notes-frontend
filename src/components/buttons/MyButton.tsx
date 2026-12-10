import clsx from "clsx";
import React from "react";
// import ReactLoading from 'react-loading';

type MyByttonKindsType =
  | "empty"
  | "primary"
  | "primaryOutline"
  | "danger"
  | "dangerOutline"
  | "success"
  | "successOutline"
  | "darkGreen"
  | "darkGreenOutline"
  | "pagination"
  | "warining"
  | "wariningOutline";
type MyButtonStyle = {
  regular: string;
  hover: string;
  selected?: string;
};

type MyButtonStyleConfigType = Record<MyByttonKindsType, MyButtonStyle>;

const MyButtonStypeConfig: MyButtonStyleConfigType = {
  pagination: {
    regular: "bg-white bg-blue-500 border-blue-500",
    hover: "hover:bg-blue-500 hover:text-white hover:border-blue-500",
    selected: "bg-blue-500 text-white border-blue-500",
  },
  empty: {
    regular: "",
    hover: "",
  },
  primary: {
    regular: "bg-blue-500 text-white border-blue-500",
    hover: "hover:bg-white hover:text-blue-500 border-blue-500",
  },
  primaryOutline: {
    regular: "bg-white text-blue-500 border-blue-500",
    hover: "hover:bg-blue-500 hover:text-white hover:border-white",
  },
  warining: {
    regular: "bg-yellow-400 text-white border-yellow-400",
    hover: "hover:bg-white hover:text-yellow-400 border-yellow-400",
  },
  wariningOutline: {
    regular: "bg-white text-yellow-400 border-yellow-400",
    hover: "hover:bg-yellow-400 hover:text-white hover:border-white",
  },
  danger: {
    regular: "bg-red-500 text-white border-red-500",
    hover: "hover:bg-white hover:text-red-500 hover:border-red-500",
  },
  dangerOutline: {
    regular: "bg-white text-red-500 border-red-500",
    hover: "hover:bg-red-500 hover:text-white hover:border-white",
  },
  success: {
    regular: "bg-green-600 text-white border-green-600",
    hover: "hover:bg-white hover:text-green-600 hover:border-green-600",
  },
  successOutline: {
    regular: "bg-white text-green-600 border-green-600",
    hover: "hover:bg-green-600 hover:text-white hover:border-white",
  },
  darkGreen: {
    regular: "bg-green-700 text-white border-green-700",
    hover: "hover:bg-white hover:text-green-700 hover:border-green-700",
  },
  darkGreenOutline: {
    regular: "bg-white text-green-600 border-green-600",
    hover: "hover:bg-green-600 hover:text-white hover:border-white",
  },
};

type ButtonKindType = keyof typeof MyButtonStypeConfig;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: ButtonKindType;
  size?: "xs" | "sm" | "md" | "xl" | "svg";
  isUppercase?: boolean;
  isCapitalize?: boolean;
  isBold?: boolean;
  className?: string;
  bold?: "semibold" | "bold";
  border?: "none" | "xs" | "sm";
  selected?: boolean;
  dataTest?: string;
  isHover?: boolean;
  isLoading?: boolean;
}

const MyButton = ({
  kind = "primary",
  size = "md",
  isUppercase = false,
  isCapitalize = false,
  className,
  bold,
  border = "xs",
  selected = false,
  dataTest,
  isHover = true,
  isLoading = false,
  ...props
}: ButtonProps) => {
  return (
    <button
      data-test={dataTest}
      className={clsx(
        "transition-colors",
        "relative",
        "disabled:bg-gray-50 disabled:text-gray-400 disabled:border-gray-300",
        "tracking-wide rounded-lg text-md",
        kind === "pagination" && selected
          ? MyButtonStypeConfig[kind].selected
          : MyButtonStypeConfig[kind].regular,
        isHover && MyButtonStypeConfig[kind].hover,
        size === "svg" && "p-1",
        size === "sm" && "px-2 py-1",
        size === "md" && "px-3 py-2",
        size === "xl" && "px-8 py-2",
        isUppercase && "uppercase",
        isCapitalize && "capitalize",
        bold === "bold" && "font-bold",
        bold === "semibold" && "font-semibold",
        border === "xs" && "border",
        border === "sm" && "border-2",
        kind !== "pagination" &&
          selected &&
          "!bg-gray-50 !text-gray-400 !border-gray-300",
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-x-2 justify-center">
        {isLoading ? (
          //   <ReactLoading type={'spin'} color={'currentColor'} height={20} width={20} />
          <>Loading...</>
        ) : (
          props.children
        )}
      </div>
    </button>
  );
};

export default MyButton;
