export interface ICommonInputProps {
   label?: string;
   error?: string;
   id?: never;
}

export interface ICommonTextInputProps extends ICommonInputProps {
   value: string;
   onChange: (value: string) => void;
}
