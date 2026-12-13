import { Container } from "@/components/ui/Container";
import { EDefaultBasicRoutePaths, EDefaultModalRoutePaths, EProjectsBasicRoutePaths } from "@/router/router";
import { signOutAction } from "@/store/sharedActions";
import { useAppDispatch } from "@/store/store";
import { useFetchUserDataQueryState } from "@/store/user/api";
import React, { type FC } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

interface Props {}

export const Header: FC<Props> = ({}) => {
   const location = useLocation();

   const { data } = useFetchUserDataQueryState();

   const dispatch = useAppDispatch();
   const navigate = useNavigate();

   const isAuth = !!data;

   const signOut = (): void => {
      dispatch(signOutAction());
      navigate("/");
   };

   return (
      <header>
         <Container>
            <div className="row py-5">
               <div className="col-4">
                  <Link className="fs-5" to={EDefaultBasicRoutePaths.landing}>
                     Главная
                  </Link>
               </div>
               <div className="col-4 text-center">
                  <Link className="fs-5" to={EProjectsBasicRoutePaths.allProjects}>
                     Мои проекты
                  </Link>
               </div>
               {/* <div className="col-3 text-center">
                  <Link className="fs-5" to={EBasicDefaultRoutePaths.admin}>
                     Админ панель
                  </Link>
               </div> */}
               <div className="col-4 text-end">
                  {isAuth ? (
                     <a className="fs-5" onClick={signOut}>
                        {data.email}
                     </a>
                  ) : (
                     <Link className="fs-5" to={EDefaultModalRoutePaths.login} state={{ background: location }}>
                        Войти
                     </Link>
                  )}
               </div>
            </div>
         </Container>
      </header>
   );
};
