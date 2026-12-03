import { useFetchUserDataQuery } from "@/store/user/api";

export function useSafetyUserId() {
   const { data } = useFetchUserDataQuery();

   if (!data?.id) throw new Error("useSafetyUserId должен использоваться внутри авторизованных маршрутов");

   return data.id;
}
