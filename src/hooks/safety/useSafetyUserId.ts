import { useFetchUserDataQueryState } from "@/store/user/api";

export function useSafetyUserId() {
   const { data } = useFetchUserDataQueryState();

   if (!data?.id) throw new Error("useSafetyUserId должен использоваться внутри авторизованных маршрутов");

   return data.id;
}
