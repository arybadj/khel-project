import React, { useLayoutEffect } from "react";
import SportPage from './SportPage';

function Cricket() {
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return <SportPage sport="Cricket" />;
}

export default Cricket;
