import React, { useEffect, useState } from "react";
import { ReactComponent as ArrowUpIcon } from "../assets/arrow-up.svg";
import styles from "./ScrollToTopButton.module.css";

const ScrollToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <button type="button" className={styles.button} onClick={scrollToTop} aria-label="Back to top">
      <ArrowUpIcon className={styles.icon} />
    </button>
  );
};

export default ScrollToTopButton;
