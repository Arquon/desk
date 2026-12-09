import { useCallback, useMemo, useState } from "react";
import { z } from "zod";

type FormErrors<T extends object> = ReturnType<typeof z.flattenError<z.infer<z.ZodType<T>>>> | undefined;

interface UseFormParams<T extends object> {
   initialData: T;
   serverData?: T;
   schema: z.ZodType<T>;
}

interface UseFormReturnType<T extends object> {
   data: T;
   changeHandler: (partialData: Partial<T>) => void;
   errors: FormErrors<T>;
   validate: (data: T) => FormErrors<T>;
}

export function useForm<T extends object>({ initialData, serverData, schema }: UseFormParams<T>): UseFormReturnType<T> {
   const [formData, setFormData] = useState<Partial<T>>({});
   const [isShowErrors, setIsShowErrors] = useState(false);

   const data = useMemo(
      () => ({
         ...initialData,
         ...serverData,
         ...formData,
      }),
      [initialData, serverData, formData]
   );

   const changeHandler = (partialData: Partial<T>): void => {
      setFormData((prevData) => ({ ...prevData, ...partialData }));
   };

   const validate = useCallback(
      (dataToValidate: T) => {
         const res = schema.safeParse(dataToValidate);

         if (res.success) return undefined;

         setIsShowErrors(true);
         return z.flattenError(res.error);
      },
      [schema]
   );

   const errors = useMemo(() => {
      if (!isShowErrors) return undefined;

      return validate(data);
   }, [isShowErrors, data, validate]);

   return { data, changeHandler, errors, validate };
}
