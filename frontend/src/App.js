import Navbar from "./navbar";
import  { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Signup from "./Signup";
import Login from "./Login";
import Movies from "./Movies";
import HelpSupport from "./HelpSupport";
import Profile from "./Profile";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
function App() {
  return (
    <>
    <BrowserRouter>
     <Navbar />
    <Routes>
    <Route path="/" element={<Home/>}></Route>
    <Route path="/signup" element={<Signup/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/movies" element={<Movies/>}/>
    <Route path="/help" element={<HelpSupport/>}/>
    <Route path="/profile" element={<Profile/>}/>
    <Route path="/forgot-password" element={<ForgotPassword/>}/>
    <Route path="/reset-password" element={<ResetPassword/>}/>
    </Routes>
    
    </BrowserRouter>
     
      
    </>
  );
}
export default App;
