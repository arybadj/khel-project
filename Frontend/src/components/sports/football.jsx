import React, { useLayoutEffect } from "react";
import SportPage from "./SportPage";

function Football() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return <SportPage sport="Football" />;
}

export default Football;
