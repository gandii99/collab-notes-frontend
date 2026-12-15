import type { JSX, ReactNode } from "react";
import type { MultiValue } from "react-select";
import AsyncSelect from "react-select/async";

type SideBarPropsSingleValue<T> = {
  id?: string;
  loadOptions: (
    inputValue: string,
    options: {
      value: T;
      label: JSX.Element;
    }[],
  ) => {
    value: T;
    label: JSX.Element;
  }[];
  options: {
    value: T;
    label: JSX.Element;
  }[];
  placeholder: ReactNode;
  errorMessage?: string;
  label: string | ReactNode;
  isMulti: false;
  onChange: (selectedOption: { value: T; label: JSX.Element } | null) => void;
  getOptionValueSelector?: undefined;
  defaultValue?: {
    value: T;
    label: JSX.Element;
  };
  isDisabled?: boolean;
  optionsLimit?: number;
  dataTest?: string;
  isClearable?: boolean;
};

type SideBarPropsMultiValue<T> = {
  id?: string;
  loadOptions: (
    inputValue: string,
    options: {
      value: T;
      label: JSX.Element;
    }[],
  ) => {
    value: T;
    label: JSX.Element;
  }[];
  options: {
    value: T;
    label: JSX.Element;
  }[];
  placeholder: ReactNode;
  errorMessage?: string;
  label?: ReactNode;
  isMulti: true;
  onChange: (
    selectedOption: MultiValue<{ value: T; label: JSX.Element }>,
  ) => void;
  getOptionValueSelector: (value: T) => string;
  defaultValue?: {
    value: T;
    label: JSX.Element;
  }[];
  isDisabled?: boolean;
  optionsLimit?: number;
  dataTest?: string;
  isClearable?: boolean;
};

const ReactSelectAsync = <T,>({
  id,
  loadOptions,
  options,
  placeholder,
  errorMessage,
  label,
  onChange,
  isMulti,
  getOptionValueSelector,
  defaultValue,
  isDisabled = false,
  optionsLimit = 250,
  dataTest,
  isClearable = true,
}: SideBarPropsSingleValue<T> | SideBarPropsMultiValue<T>) => {
  return (
    <div className="w-full text-sm" data-test={dataTest}>
      <label className="flex justify-start gap-x-1 text-sm font-medium text-gray-500">
        {label}
      </label>
      {isMulti && (
        <AsyncSelect
          isDisabled={isDisabled}
          defaultOptions={options.slice(0, 250)}
          getOptionValue={(option) => getOptionValueSelector(option.value)}
          defaultValue={defaultValue}
          isClearable={isClearable}
          isMulti={isMulti}
          loadOptions={(inputValue, callback) =>
            callback(loadOptions(inputValue, options).slice(0, 250))
          }
          id={id}
          name="prefix-number"
          options={options}
          className="basic-multi-select"
          classNamePrefix="select"
          placeholder={placeholder}
          onChange={onChange}
          styles={getMultiSelectStyles<T>()}
          //   styles={
          //     {
          //     control: (provided) => ({
          //       ...provided,
          //       fontSize: "0.875rem",
          //       color: "#d1d5db",
          //       borderColor: errorMessage ? "#fca5a5" : "#d1d5db",
          //       borderRadius: "0.375rem",
          //       "&:hover": {
          //         borderColor: "#CBD5E0",
          //       },
          //       "&:focus": {
          //         ringColor: "#6366F1",
          //         borderColor: "#6366F1",
          //         boxShadow: "0 0 0 2px rgba(100, 116, 232, 0.25)",
          //       },
          //     }),
          //     placeholder: (provided) => ({
          //       ...provided,
          //       // color: '#9CA3AF'
          //       color: "#d1d5db",
          //     }),
          //     singleValue: (provided) => ({
          //       ...provided,
          //       color: "#374151",
          //     }),
          //   }
          // }
        />
      )}
      {!isMulti && (
        <AsyncSelect
          isDisabled={isDisabled}
          defaultValue={defaultValue}
          defaultOptions={options.slice(0, optionsLimit)}
          isClearable={isClearable}
          isMulti={isMulti}
          loadOptions={(inputValue, callback) =>
            callback(loadOptions(inputValue, options).slice(0, optionsLimit))
          }
          id={id}
          name="prefix-number"
          options={options}
          className="basic-multi-select"
          classNamePrefix="select"
          placeholder={placeholder}
          onChange={onChange}
          styles={{
            control: (provided) => ({
              ...provided,
              fontSize: "0.875rem",
              color: "#d1d5db",
              borderColor: errorMessage ? "#fca5a5" : "#d1d5db",
              borderRadius: "0.375rem",
              "&:hover": {
                borderColor: "#CBD5E0",
              },
              "&:focus": {
                ringColor: "#6366F1",
                borderColor: "#6366F1",
                boxShadow: "0 0 0 2px rgba(100, 116, 232, 0.25)",
              },
            }),
            placeholder: (provided) => ({
              ...provided,
              color: "#d1d5db",
            }),
            singleValue: (provided) => ({
              ...provided,
              color: "#374151",
            }),
          }}
        />
      )}
      {errorMessage && (
        <span className="text-red-500 text-xs pl-1">{errorMessage}</span>
      )}
    </div>
  );
};

import type { StylesConfig } from "react-select";

type SelectOption<T> = {
  value: T;
  label: JSX.Element;
};

export const getMultiSelectStyles = <T,>(): StylesConfig<
  SelectOption<T>,
  true
> => ({
  control: (base, state) => ({
    ...base,
    minHeight: "42px",
    border: `1px solid ${state.isFocused ? "#3b82f6" : "#111827"}`,
    borderRadius: "10px",
    boxShadow: "none",
    cursor: "text",
    "&:hover": {
      borderColor: "#3b82f6",
    },
  }),

  valueContainer: (base) => ({
    ...base,
    padding: "5px 8px",
    gap: "6px",
  }),

  multiValue: (base) => ({
    ...base,
    backgroundColor: "transparent",
    borderRadius: "8px",
    margin: 0,
  }),

  multiValueLabel: (base) => ({
    ...base,
    padding: 0,
  }),

  multiValueRemove: (base) => ({
    ...base,
    borderRadius: "4px",
    color: "#9ca3af",
    cursor: "pointer",
    "&:hover": {
      backgroundColor: "#e5e7eb",
      color: "#374151",
    },
  }),

  placeholder: (base) => ({
    ...base,
    color: "#9ca3af",
    marginLeft: "2px",
  }),

  input: (base) => ({
    ...base,
    color: "#111827",
  }),

  indicatorsContainer: (base) => ({
    ...base,
    alignSelf: "stretch",
  }),

  clearIndicator: (base) => ({
    ...base,
    padding: "8px",
    cursor: "pointer",
  }),

  dropdownIndicator: (base) => ({
    ...base,
    padding: "8px",
    cursor: "pointer",
  }),

  menu: (base) => ({
    ...base,
    marginTop: "6px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    overflow: "hidden",
    boxShadow: "0 4px 8px rgba(0,0,0,0.08)",
  }),

  menuList: (base) => ({
    ...base,
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    padding: "8px",
  }),

  option: (base, state) => ({
    ...base,
    flex: "1 1 100px",
    minWidth: "100px",
    width: "auto",
    textAlign: "center",
    borderRadius: "6px",
    padding: "0px 0px",
    backgroundColor: state.isFocused ? "#e5e7eb" : "transparent",
    cursor: "pointer",
    "&:active": {
      backgroundColor: "#d1d5db",
    },
  }),
});

export default ReactSelectAsync;
