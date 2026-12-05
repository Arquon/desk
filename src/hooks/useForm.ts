import { useMemo, useState } from "react";
import validator, { type TValidator } from "@/utils/validator/validator";
import { type ValidationErrors } from "@/types/validator/errorTypes";

interface UseFormParams<T extends object> {
   initialData: T;
   validatorConfig: Partial<TValidator<T>>;
}

interface UseFormReturnType<T> {
   data: T;
   changeHandler: (partialData: Partial<T>) => void;
   errors: ValidationErrors<T>;
   validate: () => boolean;
}

export function useForm<T extends object>({ initialData, validatorConfig }: UseFormParams<T>): UseFormReturnType<T> {
   const [data, setData] = useState(initialData);

   const changeHandler = (partialData: Partial<T>): void => {
      setData((prevData) => ({ ...prevData, ...partialData }));
   };

   const computedErrors = useMemo(() => {
      if (!validatorConfig) return {};
      return validator(data, validatorConfig);
   }, [data, validatorConfig]);

   const validate = (): boolean => {
      return Object.keys(computedErrors).length === 0;
   };

   return { data, changeHandler, errors: computedErrors, validate };
}
