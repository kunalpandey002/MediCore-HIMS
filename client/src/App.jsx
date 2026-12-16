
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import AppRoutes from "./routes/AppRoutes";
import MedicalBackground from "./components/common/MedicalBackground";
import LoadingScreen from "./components/common/LoadingScreen";
import { useAuth } from "./context/AuthContext";

function App() {
  const {
    loading,
    user,
    authActionLoading,
    finishAuthTransition
  } = useAuth();

  const location = useLocation();

  useEffect(() => {
    if (
      user &&
      location.pathname === "/dashboard" &&
      authActionLoading
    ) {
      finishAuthTransition();
    }
  }, [
    user,
    location.pathname,
    authActionLoading,
    finishAuthTransition
  ]);

  return (
    <>
      <MedicalBackground />

      {loading ? (
        <LoadingScreen />
      ) : (
        <AppRoutes />
      )}
    </>
  );
}

export default App;
