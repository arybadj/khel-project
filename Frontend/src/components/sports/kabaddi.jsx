import React, { useLayoutEffect } from "react";
import SportPage from "./SportPage";

function Kabaddi() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return <SportPage sport="Kabaddi" />;
}

export default Kabaddi;
