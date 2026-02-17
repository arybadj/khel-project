import React, { useLayoutEffect } from "react";
import SportPage from "./SportPage";

function All() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return <SportPage sport="all" />;
}

export default All;
