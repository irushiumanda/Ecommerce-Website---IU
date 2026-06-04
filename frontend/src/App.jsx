import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import AppRoutes from "./routes";

function App() {
  return (
    <div className="app">
      <Navbar />
      <div className="app__content">
        <AppRoutes />
      </div>
      <Footer />
    </div>
  );
}

export default App;
