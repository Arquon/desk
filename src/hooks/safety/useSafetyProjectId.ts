import { type IRouteParams } from "@/router/router";
import { useParams } from "react-router-dom";

export function useSafetyProjectId() {
   const { projectId } = useParams<IRouteParams["projectView"]>();
   if (!projectId) {
      throw new Error("useProjectId должен использоваться только внутри ProjectLayout");
   }
   return projectId;
}
