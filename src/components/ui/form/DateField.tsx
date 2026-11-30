import React, { type SyntheticEvent, type FC, useId } from "react";
import DatePicker, { type ReactDatePickerProps } from "react-datepicker";

import { type ICommonInputProps } from "@/types/ICommonInputProps";
import { type Nullable, type TimeStamp } from "@/types/default";

interface DateFieldOwnProps extends ICommonInputProps {
   value: Nullable<TimeStamp>;
   onChange: (value: Nullable<TimeStamp>) => void;
   maxDate?: Nullable<TimeStamp>;
   minDate?: Nullable<TimeStamp>;
}

type DateFieldProps = DateFieldOwnProps & Omit<ReactDatePickerProps, keyof DateFieldOwnProps>;

export const DateField: FC<DateFieldProps> = ({ value, label, maxDate, minDate, onChange, ...otherProps }) => {
   const id = useId();

   const onChangeHandler = (date: Nullable<Date>, event: SyntheticEvent): void => {
      onChange(date ? date.getTime() : null);
   };

   const datePickerValue = value ? new Date(value) : null;
   const datePickerMaxDate = maxDate ? new Date(maxDate) : null;
   const datePickerMinDate = minDate ? new Date(minDate) : null;

   return (
      <div className="mb-3 me-3">
         <label className="form-label" htmlFor={id}>
            {label}
         </label>
         <DatePicker
            dateFormat="dd.MM.yyyy"
            onChange={onChangeHandler}
            selected={datePickerValue}
            id={id}
            isClearable
            locale="ru"
            maxDate={datePickerMaxDate}
            minDate={datePickerMinDate}
            placeholderText={otherProps.placeholderText ?? "Выберите дату"}
            {...otherProps}
         />
      </div>
   );
};
