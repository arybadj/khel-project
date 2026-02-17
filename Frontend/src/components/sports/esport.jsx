import React, { useLayoutEffect } from "react";
import SportPage from "./SportPage";

function Esport() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return <SportPage sport="Esport" />;
}

export default Esport;
