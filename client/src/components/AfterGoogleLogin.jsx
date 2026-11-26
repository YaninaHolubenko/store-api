import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// After Google login: takes the page saved in sessionStorage by GoogleLoginButton
// and opens it again; normal login uses location.state.from instead;
const AfterGoogleLogin = () => {
  const { isAuth, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) {
      return;
    }
/* After Google login: takes the page saved in sessionStorage by GoogleLoginButton
and opens it again; */
    const savedPage = sessionStorage.getItem("pageAfterGoogleLogin");
    if (!savedPage) {
      return;
    }

    sessionStorage.removeItem("pageAfterGoogleLogin");
    if (isAuth) {
      navigate(savedPage, { replace: true });
    }
  }, [isLoading, isAuth, navigate]);

  return null;
};

export default AfterGoogleLogin;
