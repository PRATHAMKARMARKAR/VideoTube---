import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useSelector } from "react-redux";
import { applyThemeToDom } from "./store/themeSlice";

import LandingPage    from "./components/Landingpage/LandingPage";
import Login          from "./components/login/Login";
import Logout         from "./components/logout/Logout";
import Register       from "./components/register/Register";
import Settings       from "./components/Landingpage/Settings";
import ChannelProfile from "./components/Landingpage/Channelprofile";
import WatchHistory   from "./components/Landingpage/Watchhistory";
import UploadVideo    from "./components/Landingpage/UploadVedio";
import WatchPage      from "./components/Landingpage/WatchPage";
import ThemeToggle    from "./components/ThemeToggle";

// Syncs Redux theme state → DOM data-theme attribute
// useEffect is the CORRECT place for DOM side effects (not inside reducers)
function ThemeApplier() {
  const theme = useSelector((s) => s.theme.current);
  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);
  return null;
}

export default function App() {
  return (
    <>
      <Router>
        <ThemeApplier />

        <Routes>
          <Route path="/"               element={<LandingPage />} />
          <Route path="/Login"          element={<Login />} />
          <Route path="/Logout"         element={<Logout />} />
          <Route path="/Register"       element={<Register />} />

          <Route path="/settings"           element={<Settings />} />
          <Route path="/channel"            element={<ChannelProfile />} />
          <Route path="/channel/:username"  element={<ChannelProfile />} />
          <Route path="/watch-history"      element={<WatchHistory />} />
          <Route path="/upload"             element={<UploadVideo />} />
          <Route path="/watch/:videoId"     element={<WatchPage />} />
        </Routes>

        <ThemeToggle />
      </Router>
    </>
  );
}