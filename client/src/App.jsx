
import AppRoutes from "./routes/AppRoutes";
import MedicalBackground from "./components/common/MedicalBackground";
import LoadingScreen from "./components/common/LoadingScreen";
import { useAuth } from "./context/AuthContext";

function App() {
  const { loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <MedicalBackground />
      <AppRoutes />
    </>
  );
}

export default App;
